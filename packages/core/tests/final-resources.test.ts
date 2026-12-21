import { describe, it, expect } from 'vitest';

import { MidadPDF } from '../src/index.js';

import {
    withResourceDeadline
} from '../src/resource-regions.js';

const broken =
    'data:image/png;base64,aW52YWxpZA==';

const valid =
    'data:image/svg+xml;base64,'
    + Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"'
        + ' width="100" height="100">'
        + '<rect width="100" height="100" fill="red"/>'
        + '</svg>'
    ).toString('base64');

describe('Final resource validation', () => {

    it('loads lazy images outside the viewport', async () => {

        const result = await new MidadPDF().render(
            `<div style="height:2000px"></div>
             <img loading="lazy" src="${valid}">`,
            { strictResources: true }
        );

        expect(
            result.diagnostics?.images.loaded
        ).toBe(1);

    }, 60000);

    it('detects corrupted lazy images', async () => {

        await expect(
            new MidadPDF().render(
                `<div style="height:2000px"></div>
                 <img loading="lazy" src="${broken}">`,
                { strictResources: true }
            )
        ).rejects.toMatchObject({
            code: 'RESOURCE_VALIDATION_FAILED'
        });

    }, 60000);

    it('detects lazy header images', async () => {

        const result = await new MidadPDF().render(
            '<h1>Body</h1>',
            {
                strictResources: true,
                displayHeaderFooter: true,
                headerTemplate:
                    `<img loading="lazy" src="${valid}">`,
                margin: {
                    top: '35mm'
                }
            }
        );

        expect(
            result.diagnostics?.regions?.header?.images.loaded
        ).toBe(1);

    }, 60000);

    it('does not reject unused font declarations', async () => {

        const result = await new MidadPDF().render(
            `<style>
                @font-face {
                    font-family: UnusedFont;
                    src: url(data:font/woff2;base64,aW52YWxpZA==);
                }
             </style>
             <p style="font-family:Arial">Body</p>`,
            { strictResources: true }
        );

        expect(
            result.diagnostics?.fonts.failed
        ).toBe(0);

        expect(
            result.diagnostics?.fonts.unused
        ).toBe(1);

    }, 60000);

    it('detects print-only blocked CSS resources', async () => {

        const result = await new MidadPDF().render(
            `<style>
                @media print {
                    .print-only {
                        background-image:
                            url(https://example.invalid/print.png);
                    }
                }
             </style>
             <div class="print-only">Print</div>`,
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.blockedResources
        ).toBeGreaterThan(0);

    }, 60000);

    it('ignores resources in disabled templates', async () => {

        const result = await new MidadPDF().render(
            '<h1>Body</h1>',
            {
                strictResources: true,
                displayHeaderFooter: false,
                headerTemplate: `<img src="${broken}">`,
                footerTemplate: `<img src="${broken}">`
            }
        );

        expect(
            Object.keys(result.diagnostics?.regions ?? {})
        ).toEqual(['body']);

    }, 60000);

    it('limits issue count without losing counters', async () => {

        const result = await new MidadPDF().render(
            `<img src="${broken}">`.repeat(150),
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.images.failed
        ).toBe(150);

        expect(
            result.diagnostics?.issues.length
        ).toBe(100);

    }, 60000);

    it('preserves regional counters above issue limit', async () => {

        const result = await new MidadPDF().render(
            `<img src="${broken}">`.repeat(120),
            {
                resourceDiagnostics: true,
                displayHeaderFooter: true,
                headerTemplate: `<img src="${broken}">`,
                footerTemplate: `<img src="${broken}">`
            }
        );

        expect(
            result.diagnostics?.images.failed
        ).toBe(122);

        expect(
            result.diagnostics?.issues.length
        ).toBe(100);

        expect(
            result.diagnostics?.regions?.header?.images.failed
        ).toBe(1);

        expect(
            result.diagnostics?.regions?.footer?.images.failed
        ).toBe(1);

    }, 60000);

    it('does not expose local file paths in diagnostics', async () => {

        const result = await new MidadPDF().render(
            '<img src="file:///private/midad-secret.png">',
            { resourceDiagnostics: true }
        );

        expect(
            result.diagnostics?.images.failed
        ).toBe(1);

        expect(
            JSON.stringify(result.diagnostics)
        ).not.toContain('midad-secret.png');

    }, 60000);

    it('returns completed operations before deadline', async () => {

        await expect(
            withResourceDeadline(
                Promise.resolve('completed'),
                1000
            )
        ).resolves.toBe('completed');

    });

    it('rejects unfinished operations after deadline', async () => {

        await expect(
            withResourceDeadline(
                new Promise<void>(() => {}),
                30
            )
        ).rejects.toMatchObject({
            code: 'RESOURCE_INSPECTION_TIMEOUT'
        });

    });

    it('preserves errors from inspected operations', async () => {

        await expect(
            withResourceDeadline(
                Promise.reject(new Error('Inspection failed')),
                1000
            )
        ).rejects.toThrow('Inspection failed');

    });
});
