# Quick Start

Generate your first PDF using the MidadPDF Node.js engine.

::: warning Before you begin
The npm package has not been published yet. This example is intended for use after publication or in a project where `@midadpdf/core` is already installed.
:::

## 1. Create a JavaScript file

Create `generate.mjs`:

```javascript id="r8j8kw"
import { MidadPDF } from '@midadpdf/core'

const pdf = new MidadPDF()

const html = `
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 24px;
      color: #17365d;
    }
    h1 { font-size: 28px; }
  </style>
</head>
<body>
  <h1>Hello from MidadPDF</h1>
  <p>This document was generated using Node.js.</p>
</body>
</html>
`

const result = await pdf.save(html, 'example.pdf', {
  format: 'A4',
  language: 'en',
  direction: 'ltr',
  printBackground: true,
  margin: {
    top: '15mm',
    right: '15mm',
    bottom: '15mm',
    left: '15mm'
  }
})

console.log(`Generated PDF: ${result.size} bytes`)
```

## 2. Run the example

```bash id="u89bj3"
node generate.mjs
```

The file `example.pdf` will be created in the current working directory.

## 3. Render to memory

If you need the PDF as a buffer instead of saving it to disk:

```javascript id="flq2qc"
const result = await pdf.render('<h1>Hello PDF</h1>', {
  format: 'A4'
})

console.log(result.buffer)
console.log(result.mimeType)
console.log(result.durationMs)
```

## 4. Arabic and RTL

To generate an Arabic document, use Arabic HTML and the appropriate rendering options:

```javascript id="3eexnk"
const htmlArabic = `
<html lang="ar" dir="rtl">
  <meta charset="UTF-8">
  <body>
    <h1>مرحباً بكم في مداد PDF</h1>
    <p>هذا مستند باللغة العربية.</p>
  </body>
</html>
`

await pdf.save(htmlArabic, 'arabic.pdf', {
  format: 'A4',
  language: 'ar',
  direction: 'rtl'
})
```

For reliable Arabic glyph rendering, ensure that the runtime has a suitable Arabic font available or embed one in the document.

## Next steps

Read the [Laravel Guide](/en/laravel) or explore [Examples](/en/examples).
