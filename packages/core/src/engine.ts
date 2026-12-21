
import {
    inspectTemplate,
    mergeResourceRegions,
    withResourceDeadline
} from './resource-regions.js';

import type {
    ResourceDiagnostics,
    ResourceRegion
} from './resource-inspector.js';

import { ResourceInspector } from './resource-inspector.js';
import puppeteer from 'puppeteer';
import type { Browser } from 'puppeteer';
import { writeFile } from 'node:fs/promises';
import { MidadPDFError } from './errors.js';

import type {
    EngineOptions,
    RenderOptions,
    RenderResult
} from './types.js';

export class MidadPDF {

    private readonly engineOptions: EngineOptions;

    constructor(options: EngineOptions = {}) {
        this.engineOptions = { ...options };
    }

    async render(
        html: string,
        options: RenderOptions = {}
    ): Promise<RenderResult> {

        if (typeof html !== 'string' || !html.trim()) {
            throw new MidadPDFError(
                'HTML content must not be empty.',
                'INVALID_HTML'
            );
        }

        if (Buffer.byteLength(html, 'utf8') > 10 * 1024 * 1024) {
            throw new MidadPDFError(
                'HTML content exceeds 10 MB.',
                'HTML_TOO_LARGE'
            );
        }

        const customSize =
            options.width !== undefined ||
            options.height !== undefined;

        if (customSize) {
            const validDimension = (value: unknown): boolean => {
                if (typeof value !== 'string') return false;

                const match = /^(\d+(?:\.\d+)?)(mm|cm|in|px)$/.exec(value);

                if (!match) return false;

                const amount = Number(match[1]);
                const unit = match[2];

                const factors: Record<string, number> = {
                    mm: 1,
                    cm: 10,
                    in: 25.4,
                    px: 25.4 / 96
                };

                const mm = amount * (factors[unit ?? ''] ?? 0);

                return Number.isFinite(mm)
                    && mm >= 10
                    && mm <= 1000;
            };

            if (!validDimension(options.width)
                || !validDimension(options.height)) {
                throw new MidadPDFError(
                    'Invalid custom paper dimensions.',
                    'INVALID_PAGE_SIZE'
                );
            }
        }

        const timeout = options.timeout ?? 30000;

        if (!Number.isFinite(timeout) ||
            timeout < 1000 || timeout > 120000) {
            throw new MidadPDFError(
                'Timeout must be between 1000 and 120000 ms.',
                'INVALID_TIMEOUT'
            );
        }

        const startedAt = Date.now();

        let browser: Browser | undefined;

        try {

            browser = await puppeteer.launch({
                headless: true,
                executablePath:
                    this.engineOptions.executablePath,
                timeout
            });

            const page = await browser.newPage();

            page.setDefaultTimeout(timeout);
            page.setDefaultNavigationTimeout(timeout);

            // Initial secure defaults:
            // No document JavaScript or remote resources.

            await page.setJavaScriptEnabled(false);
            const resourceInspector = new ResourceInspector();

            const inspectResources =
                options.strictResources === true
                || options.resourceDiagnostics === true;

            const blockedRequests = new WeakSet<object>();

            if (inspectResources) {
                page.on('requestfailed', request => {
                    if (!blockedRequests.has(request)) {
                        resourceInspector.recordFailed();
                    }
                });
            }

            await page.setRequestInterception(true);

            page.on('request', request => {

                const url = request.url();

                if (
                    url.startsWith('data:') ||
                    url === 'about:blank'
                ) {
                    void request.continue().catch(() => {});
                } else {
                    void (
                    inspectResources
                        ? (
                            blockedRequests.add(request),
                            resourceInspector.recordBlocked(),
                            request.abort()
                        )
                        : request.abort()
                ).catch(() => {});
                }
            });

            // Load print-specific resources before inspection.
            if (inspectResources) {
                await page.emulateMediaType('print');
            }

            await page.setContent(html, {
                waitUntil: 'load',
                timeout
            });

            await page.evaluate(
                async (language, direction) => {

                    if (language) {
                        document.documentElement.lang = language;
                    }

                    if (direction) {
                        document.documentElement.dir = direction;
                    }

                    await document.fonts.ready;

                },
                options.language,
                options.direction
            );

            await page.emulateMediaType('print');

            let diagnostics: ResourceDiagnostics | undefined;

            if (inspectResources) {

                const inspectionDeadline = Date.now() + timeout;

                const remaining = (): number => {

                    const value = inspectionDeadline - Date.now();

                    if (value <= 0) {
                        throw new MidadPDFError(
                            'Resource inspection timed out',
                            'RESOURCE_INSPECTION_TIMEOUT'
                        );
                    }

                    return value;
                };

                const reports: Partial<
                    Record<ResourceRegion, ResourceDiagnostics>
                > = {};

                reports.body = await withResourceDeadline(
                    resourceInspector.inspect(page),
                    remaining()
                );

                if (options.displayHeaderFooter === true) {

                    if (options.headerTemplate?.trim()) {

                        reports.header = await inspectTemplate(
                            browser,
                            options.headerTemplate,
                            remaining()
                        );
                    }

                    if (options.footerTemplate?.trim()) {

                        reports.footer = await inspectTemplate(
                            browser,
                            options.footerTemplate,
                            remaining()
                        );
                    }
                }

                diagnostics = mergeResourceRegions(reports);
            }

            if (
                options.strictResources === true
                && diagnostics
                && ResourceInspector.hasFailures(diagnostics)
            ) {
                throw new MidadPDFError(
                    'Resource validation failed: '
                    + JSON.stringify(diagnostics),
                    'RESOURCE_VALIDATION_FAILED'
                );
            }

            const pdf = await page.pdf({
                format: customSize
                    ? undefined
                    : (options.format ?? 'A4'),
                width: customSize ? options.width : undefined,
                height: customSize ? options.height : undefined,
                landscape: options.landscape ?? false,
                margin: options.margin,
                printBackground:
                    options.printBackground ?? true,
                preferCSSPageSize:
                    options.preferCSSPageSize ?? true,
                displayHeaderFooter:
                    options.displayHeaderFooter ?? false,
                headerTemplate:
                    options.headerTemplate?.trim()
                    || '<div></div>',
                footerTemplate:
                    options.footerTemplate?.trim()
                    || '<div></div>',
                timeout,
                waitForFonts: true
            });

            const buffer = Buffer.from(pdf);

            if (buffer.subarray(0, 5).toString() !== '%PDF-') {
                throw new MidadPDFError(
                    'Invalid PDF output.',
                    'INVALID_PDF'
                );
            }

            return {
                buffer,
                size: buffer.length,
                mimeType: 'application/pdf',
                ...(diagnostics ? { diagnostics } : {}),
                durationMs: Date.now() - startedAt
            };

        } catch (error) {

            if (error instanceof MidadPDFError) {
                throw error;
            }

            throw new MidadPDFError(
                'Unable to render PDF.',
                'RENDER_FAILED',
                error
            );

        } finally {

            if (browser) {
                await browser.close();
            }
        }
    }

    async save(
        html: string,
        outputPath: string,
        options: RenderOptions = {}
    ): Promise<RenderResult> {

        const result = await this.render(html, options);

        await writeFile(outputPath, result.buffer);

        return result;
    }
}
