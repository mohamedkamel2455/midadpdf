import type { Browser } from 'puppeteer';

import {
    ResourceInspector,
    type ResourceDiagnostics,
    type ResourceRegion
} from './resource-inspector.js';

import { MidadPDFError } from './errors.js';

export async function withResourceDeadline<T>(
    operation: Promise<T>,
    timeout: number
): Promise<T> {

    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
        return await Promise.race([
            operation,
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => {
                    reject(new MidadPDFError(
                        'Resource inspection timed out',
                        'RESOURCE_INSPECTION_TIMEOUT'
                    ));
                }, timeout);
            })
        ]);
    } finally {
        if (timer !== undefined) {
            clearTimeout(timer);
        }
    }
}

export async function inspectTemplate(
    browser: Browser,
    html: string,
    timeout: number
): Promise<ResourceDiagnostics> {

    const page = await browser.newPage();

    const inspector = new ResourceInspector();
    const blocked = new WeakSet<object>();

    try {
        page.setDefaultTimeout(timeout);
        page.setDefaultNavigationTimeout(timeout);

        await page.setJavaScriptEnabled(false);

        await page.setRequestInterception(true);

        page.on('requestfailed', request => {
            if (!blocked.has(request)) {
                inspector.recordFailed();
            }
        });

        page.on('request', request => {

            const url = request.url();

            if (
                url.startsWith('data:')
                || url === 'about:blank'
            ) {
                void request.continue().catch(() => {});
                return;
            }

            blocked.add(request);

            inspector.recordBlocked();

            void request.abort().catch(() => {});
        });

        return await withResourceDeadline(
            (async () => {

                await page.emulateMediaType('print');

                await page.setContent(
                    '<!DOCTYPE html>'
                    + '<html><head>'
                    + '<meta charset="UTF-8">'
                    + '</head><body>'
                    + html
                    + '</body></html>',
                    {
                        waitUntil: 'load',
                        timeout
                    }
                );

                return await inspector.inspect(page);

            })(),
            timeout
        );

    } finally {
        await page.close().catch(() => {});
    }
}

export function mergeResourceRegions(
    reports: Partial<
        Record<ResourceRegion, ResourceDiagnostics>
    >
): ResourceDiagnostics {

    const result: ResourceDiagnostics = {
        images: {
            total: 0,
            loaded: 0,
            failed: 0
        },
        fonts: {
            total: 0,
            loaded: 0,
            failed: 0,
            unused: 0
        },
        blockedResources: 0,
        failedRequests: 0,
        issues: [],
        regions: {}
    };

    const names: ResourceRegion[] = [
        'body',
        'header',
        'footer'
    ];

    for (const region of names) {

        const report = reports[region];

        if (!report) {
            continue;
        }

        const regionalReport = {
            ...report,
            issues: report.issues.map(issue => ({
                ...issue,
                region
            }))
        };

        result.regions![region] = regionalReport;

        result.images.total += report.images.total;
        result.images.loaded += report.images.loaded;
        result.images.failed += report.images.failed;

        result.fonts.total += report.fonts.total;
        result.fonts.loaded += report.fonts.loaded;
        result.fonts.failed += report.fonts.failed;
        result.fonts.unused += report.fonts.unused;

        result.blockedResources += report.blockedResources;
        result.failedRequests += report.failedRequests;

        result.issues.push(
            ...regionalReport.issues.slice(
                0,
                Math.max(0, 100 - result.issues.length)
            )
        );
    }

    return result;
}
