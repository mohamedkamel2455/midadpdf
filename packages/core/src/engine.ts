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
            await page.setRequestInterception(true);

            page.on('request', request => {

                const url = request.url();

                if (
                    url.startsWith('data:') ||
                    url === 'about:blank'
                ) {
                    void request.continue().catch(() => {});
                } else {
                    void request.abort().catch(() => {});
                }
            });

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

            const pdf = await page.pdf({
                format: options.format ?? 'A4',
                landscape: options.landscape ?? false,
                margin: options.margin,
                printBackground:
                    options.printBackground ?? true,
                preferCSSPageSize:
                    options.preferCSSPageSize ?? true,
                displayHeaderFooter:
                    options.displayHeaderFooter ?? false,
                headerTemplate: options.headerTemplate,
                footerTemplate: options.footerTemplate,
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
