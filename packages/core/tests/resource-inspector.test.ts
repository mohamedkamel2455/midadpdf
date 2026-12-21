import { describe, it, expect } from 'vitest';
import { MidadPDF } from '../src/index.js';

const validImage =
    'data:image/svg+xml;base64,'
    + Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"'
        + ' width="100" height="100">'
        + '<rect width="100" height="100" fill="red"/>'
        + '</svg>'
    ).toString('base64');

const brokenImage =
    'data:image/png;base64,aW52YWxpZA==';

describe('Resource Inspector', () => {

    it('preserves default rendering behavior', async () => {

        const engine = new MidadPDF();

        const result = await engine.render(
            `<img src="${brokenImage}">`
        );

        expect(result.buffer.toString(
            'ascii', 0, 5
        )).toBe('%PDF-');

        expect(result.diagnostics).toBeUndefined();

    }, 60000);

    it('returns diagnostics for healthy HTML', async () => {

        const result = await new MidadPDF().render(
            '<h1>Healthy document</h1>',
            { resourceDiagnostics: true }
        );

        expect(result.diagnostics?.images.failed).toBe(0);
        expect(result.diagnostics?.fonts.failed).toBe(0);
        expect(result.diagnostics?.blockedResources).toBe(0);

    }, 60000);

    it('detects a successfully loaded image', async () => {

        const result = await new MidadPDF().render(
            `<img src="${validImage}">`,
            { resourceDiagnostics: true }
        );

        expect(result.diagnostics?.images).toEqual({
            total: 1,
            loaded: 1,
            failed: 0
        });

    }, 60000);

    it('detects a corrupted image', async () => {

        const result = await new MidadPDF().render(
            `<img src="${brokenImage}">`,
            { resourceDiagnostics: true }
        );

        expect(result.diagnostics?.images.failed).toBe(1);

    }, 60000);

    it('rejects corrupted images in strict mode', async () => {

        await expect(
            new MidadPDF().render(
                `<img src="${brokenImage}">`,
                { strictResources: true }
            )
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('accepts valid images in strict mode', async () => {

        const result = await new MidadPDF().render(
            `<img src="${validImage}">`,
            { strictResources: true }
        );

        expect(result.diagnostics?.images.loaded).toBe(1);
        expect(result.size).toBeGreaterThan(1000);

    }, 60000);

    it('detects blocked remote images', async () => {

        const result = await new MidadPDF().render(
            '<img src="https://example.invalid/logo.png">',
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.blockedResources
        ).toBeGreaterThan(0);

        expect(result.diagnostics?.images.failed).toBe(1);

    }, 60000);

    it('rejects blocked resources in strict mode', async () => {

        await expect(
            new MidadPDF().render(
                '<img src="https://example.invalid/logo.png">',
                { strictResources: true }
            )
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('detects mixed healthy and broken images', async () => {

        const result = await new MidadPDF().render(
            `<img src="${validImage}">
             <img src="${brokenImage}">`,
            { resourceDiagnostics: true }
        );

        expect(result.diagnostics?.images).toEqual({
            total: 2,
            loaded: 1,
            failed: 1
        });

    }, 60000);

    it('detects corrupted font resources', async () => {

        const html = `
            <style>
                @font-face {
                    font-family: BrokenFont;
                    src: url(
                        data:font/woff2;base64,aW52YWxpZA==
                    ) format('woff2');
                }
                body {
                    font-family: BrokenFont, sans-serif;
                }
            </style>
            <p>Font validation test</p>
        `;

        const result = await new MidadPDF().render(
            html,
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.fonts.failed
        ).toBeGreaterThan(0);

    }, 60000);

    it('rejects corrupted fonts in strict mode', async () => {

        const html = `
            <style>
                @font-face {
                    font-family: BrokenFont;
                    src: url(
                        data:font/woff2;base64,aW52YWxpZA==
                    ) format('woff2');
                }
                body {
                    font-family: BrokenFont, sans-serif;
                }
            </style>
            <p>Font validation test</p>
        `;

        await expect(
            new MidadPDF().render(
                html,
                { strictResources: true }
            )
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('detects blocked CSS background resources', async () => {

        const result = await new MidadPDF().render(
            `<div style="
                width:200px;
                height:200px;
                background-image:
                    url(https://example.invalid/bg.png);
            ">Background</div>`,
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.blockedResources
        ).toBeGreaterThan(0);

    }, 60000);

    it('isolates diagnostics between renders', async () => {

        const engine = new MidadPDF();

        const first = await engine.render(
            `<img src="${brokenImage}">`,
            { resourceDiagnostics: true }
        );

        const second = await engine.render(
            '<h1>Clean document</h1>',
            { resourceDiagnostics: true }
        );

        expect(first.diagnostics?.images.failed).toBe(1);
        expect(second.diagnostics?.images.failed).toBe(0);

    }, 60000);

    it('does not expose blocked URLs in diagnostics', async () => {

        const result = await new MidadPDF().render(
            '<img src="https://example.invalid/'
                + 'logo.png?token=private-value">',
            { resourceDiagnostics: true }
        );

        expect(
            JSON.stringify(result.diagnostics)
        ).not.toContain('private-value');

    }, 60000);
});
