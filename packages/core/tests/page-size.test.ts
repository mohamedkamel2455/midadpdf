
import { describe, it, expect } from 'vitest';
import { MidadPDF } from '../src/index.js';

describe('Custom Paper Size', () => {

    const engine = new MidadPDF();

    it.each([
        ['80mm', '200mm'],
        ['18cm', '24cm'],
        ['4in', '6in'],
        ['600px', '800px']
    ])(
        'renders custom dimensions %s x %s',
        async (width, height) => {

            const result = await engine.render(
                '<h1>MidadPDF Custom Size</h1>',
                {
                    width,
                    height,
                    preferCSSPageSize: false
                }
            );

            expect(
                result.buffer.subarray(0, 5).toString()
            ).toBe('%PDF-');

            expect(result.size).toBeGreaterThan(1000);
        },
        60000
    );

    it.each([
        { width: '80mm' },
        { height: '200mm' },
        { width: '0mm', height: '200mm' },
        { width: '-80mm', height: '200mm' },
        { width: '2000mm', height: '200mm' },
        { width: '80kg', height: '200mm' },
        { width: 'NaNmm', height: '200mm' },
        { width: '1mm', height: '200mm' }
    ])(
        'rejects invalid dimensions %j',
        async (options) => {

            await expect(
                engine.render('<p>Test</p>', options)
            ).rejects.toMatchObject({
                code: 'INVALID_PAGE_SIZE'
            });
        }
    );
});
