import type { Page } from 'puppeteer';

export type ResourceRegion = 'body' | 'header' | 'footer';

export interface ResourceIssue {
    region?: ResourceRegion;
    type: 'image' | 'font' | 'request';
    reason: string;
}

export interface ResourceDiagnostics {
    regions?: Partial<Record<ResourceRegion, ResourceDiagnostics>>;
    images: {
        total: number;
        loaded: number;
        failed: number;
    };
    fonts: {
        total: number;
        loaded: number;
        failed: number;
        unused: number;
    };
    blockedResources: number;
    failedRequests: number;
    issues: ResourceIssue[];
}

export class ResourceInspector {

    private blocked = 0;
    private failed = 0;

    private issues: ResourceIssue[] = [];

    public recordBlocked(): void {
        this.blocked++;

        this.addIssue({
            type: 'request',
            reason: 'Resource blocked by network policy'
        });
    }

    public recordFailed(): void {
        this.failed++;

        this.addIssue({
            type: 'request',
            reason: 'Resource request failed'
        });
    }

    private addIssue(issue: ResourceIssue): void {
        if (this.issues.length < 100) {
            this.issues.push(issue);
        }
    }

    public async inspect(
        page: Page
    ): Promise<ResourceDiagnostics> {

        // Settle pending print-media resource requests.
        await page.waitForNetworkIdle({
            idleTime: 100
        });

        const result = await page.evaluate(async () => {

            const images = Array.from(document.images);

            for (const image of images) {
                if (image.loading === 'lazy') {
                    image.loading = 'eager';
                }
            }

            // Force layout before inspecting font status.
            document.documentElement.getBoundingClientRect();

            await document.fonts.ready;

            const imageResults = await Promise.all(
                images.map(async image => {

                    if (!image.getAttribute('src')
                        && !image.getAttribute('srcset')) {
                        return false;
                    }

                    try {
                        await image.decode();

                        return image.complete
                            && image.naturalWidth > 0
                            && image.naturalHeight > 0;

                    } catch {
                        return false;
                    }
                })
            );

            const fonts = Array.from(document.fonts);

            return {
                images: {
                    total: images.length,
                    loaded: imageResults.filter(
                        value => value
                    ).length,
                    failed: imageResults.filter(
                        value => !value
                    ).length
                },
                fonts: {
                    total: fonts.length,
                    loaded: fonts.filter(
                        font => font.status === 'loaded'
                    ).length,
                    failed: fonts.filter(
                        font => font.status === 'error'
                    ).length,
                    unused: fonts.filter(
                        font => font.status === 'unloaded'
                    ).length
                }
            };
        });

        // Include requests triggered by lazy images and fonts.
        await page.waitForNetworkIdle({
            idleTime: 100
        });

        for (
            let i = 0;
            i < Math.min(result.images.failed, 100);
            i++
        ) {
            this.addIssue({
                type: 'image',
                reason: 'Image missing or could not be decoded'
            });
        }

        for (
            let i = 0;
            i < Math.min(result.fonts.failed, 100);
            i++
        ) {
            this.addIssue({
                type: 'font',
                reason: 'Font could not be loaded'
            });
        }

        return {
            ...result,
            blockedResources: this.blocked,
            failedRequests: this.failed,
            issues: [...this.issues]
        };
    }

    public static hasFailures(
        diagnostics: ResourceDiagnostics
    ): boolean {

        return diagnostics.images.failed > 0
            || diagnostics.fonts.failed > 0
            || diagnostics.blockedResources > 0
            || diagnostics.failedRequests > 0;
    }
}
