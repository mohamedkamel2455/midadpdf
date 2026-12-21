import { describe, it, expect } from 'vitest';
import { MidadPDF } from '../src/index.js';

const broken =
    '<img src="data:image/png;base64,aW52YWxpZA==">';

const valid =
    '<img width="40" height="20" src="data:image/svg+xml;base64,'
    + Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"'
        + ' width="40" height="20">'
        + '<rect width="40" height="20" fill="blue"/>'
        + '</svg>'
    ).toString('base64')
    + '">';

const remote =
    '<img src="https://example.invalid/logo.png">';

const body = '<h1>Resource regions</h1>';

const defaults = {
    displayHeaderFooter: true,
    resourceDiagnostics: true,
    margin: {
        top: '30mm',
        bottom: '30mm'
    }
};

describe('Resource regions', () => {

    it('reports body resources independently', async () => {

        const result = await new MidadPDF().render(
            valid,
            defaults
        );

        expect(
            result.diagnostics?.regions?.body?.images.loaded
        ).toBe(1);

    }, 60000);

    it('detects valid header image', async () => {

        const result = await new MidadPDF().render(
            body,
            {
                ...defaults,
                headerTemplate: valid
            }
        );

        expect(
            result.diagnostics?.regions?.header?.images.loaded
        ).toBe(1);

    }, 60000);

    it('detects valid footer image', async () => {

        const result = await new MidadPDF().render(
            body,
            {
                ...defaults,
                footerTemplate: valid
            }
        );

        expect(
            result.diagnostics?.regions?.footer?.images.loaded
        ).toBe(1);

    }, 60000);

    it('detects broken header image', async () => {

        const result = await new MidadPDF().render(
            body,
            {
                ...defaults,
                headerTemplate: broken
            }
        );

        expect(
            result.diagnostics?.regions?.header?.images.failed
        ).toBe(1);

        expect(result.diagnostics?.issues).toContainEqual(
            expect.objectContaining({
                region: 'header',
                type: 'image'
            })
        );

    }, 60000);

    it('detects broken footer image', async () => {

        const result = await new MidadPDF().render(
            body,
            {
                ...defaults,
                footerTemplate: broken
            }
        );

        expect(
            result.diagnostics?.regions?.footer?.images.failed
        ).toBe(1);

    }, 60000);

    it('rejects broken header in strict mode', async () => {

        await expect(
            new MidadPDF().render(body, {
                ...defaults,
                strictResources: true,
                headerTemplate: broken
            })
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('rejects broken footer in strict mode', async () => {

        await expect(
            new MidadPDF().render(body, {
                ...defaults,
                strictResources: true,
                footerTemplate: broken
            })
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('merges image counters from all regions', async () => {

        const result = await new MidadPDF().render(
            valid,
            {
                ...defaults,
                headerTemplate: valid,
                footerTemplate: valid
            }
        );

        expect(result.diagnostics?.images).toEqual({
            total: 3,
            loaded: 3,
            failed: 0
        });

    }, 60000);

    it('identifies blocked header resources', async () => {

        await expect(
            new MidadPDF().render(body, {
                ...defaults,
                strictResources: true,
                headerTemplate: remote
            })
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED',
            message: expect.stringContaining('"region":"header"')
        });

    }, 60000);

    it('identifies blocked footer resources', async () => {

        await expect(
            new MidadPDF().render(body, {
                ...defaults,
                strictResources: true,
                footerTemplate: remote
            })
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED',
            message: expect.stringContaining('"region":"footer"')
        });

    }, 60000);

    it('detects broken header fonts', async () => {

        const header = `
            <style>
                @font-face {
                    font-family: BrokenFont;
                    src: url(data:font/woff2;base64,aW52YWxpZA==)
                        format('woff2');
                }
            </style>
            <div style="font-family:BrokenFont,sans-serif">
                Header font
            </div>
        `;

        await expect(
            new MidadPDF().render(body, {
                ...defaults,
                strictResources: true,
                headerTemplate: header
            })
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('ignores disabled header and footer', async () => {

        const result = await new MidadPDF().render(
            body,
            {
                ...defaults,
                displayHeaderFooter: false,
                strictResources: true,
                headerTemplate: broken,
                footerTemplate: broken
            }
        );

        expect(result.diagnostics?.images.failed).toBe(0);

        expect(
            result.diagnostics?.regions?.header
        ).toBeUndefined();

        expect(
            result.diagnostics?.regions?.footer
        ).toBeUndefined();

    }, 60000);
});
