import { describe, it, expect } from 'vitest';
import { MidadPDF } from '../src/index.js';

describe('MidadPDF Core', () => {

    const engine = new MidadPDF();

    it('rejects empty HTML', async () => {

        await expect(
            engine.render('')
        ).rejects.toMatchObject({
            code: 'INVALID_HTML'
        });
    });

    it('rejects oversized HTML', async () => {

        await expect(
            engine.render('x'.repeat(11 * 1024 * 1024))
        ).rejects.toMatchObject({
            code: 'HTML_TOO_LARGE'
        });
    });

    it('rejects invalid timeout', async () => {

        await expect(
            engine.render('<h1>Test</h1>', {
                timeout: -1
            })
        ).rejects.toMatchObject({
            code: 'INVALID_TIMEOUT'
        });
    });

    it('renders English HTML', async () => {

        const result = await engine.render(
            '<h1>Hello MidadPDF</h1>'
        );

        expect(result.buffer.subarray(0, 5).toString())
            .toBe('%PDF-');

        expect(result.size).toBeGreaterThan(1000);

    }, 60000);

    it('renders Arabic RTL HTML', async () => {

        const result = await engine.render(
            '<h1>مرحباً بكم في مداد</h1>',
            {
                language: 'ar',
                direction: 'rtl'
            }
        );

        expect(result.mimeType).toBe('application/pdf');

        expect(result.buffer.subarray(0, 5).toString())
            .toBe('%PDF-');

    }, 60000);

    it('renders multilingual documents', async () => {

        const result = await engine.render(`
            <html>
                <meta charset="UTF-8">
                <body>
                    <p dir="rtl">اللغة العربية</p>
                    <p dir="ltr">English</p>
                    <p dir="ltr">Français</p>
                    <p dir="rtl">اردو</p>
                    <p dir="ltr">日本語</p>
                    <p dir="ltr">中文</p>
                    <p dir="ltr">Русский</p>
                </body>
            </html>
        `);

        expect(result.size).toBeGreaterThan(1000);

    }, 60000);

    it('supports landscape orientation', async () => {

        const result = await engine.render(
            '<h1>Landscape document</h1>',
            {
                format: 'A4',
                landscape: true,
                preferCSSPageSize: false
            }
        );

        expect(result.size).toBeGreaterThan(1000);

    }, 60000);

    it('supports headers and footers', async () => {

        const result = await engine.render(
            '<h1>Document content</h1>',
            {
                displayHeaderFooter: true,
                margin: {
                    top: '20mm',
                    bottom: '20mm'
                },
                headerTemplate:
                    '<div style="font-size:10px">MidadPDF</div>',
                footerTemplate:
                    '<div style="font-size:10px">' +
                    '<span class="pageNumber"></span>' +
                    ' / ' +
                    '<span class="totalPages"></span>' +
                    '</div>'
            }
        );

        expect(result.size).toBeGreaterThan(1000);

    }, 60000);
});
