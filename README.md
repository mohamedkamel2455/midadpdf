# MidadPDF

Modern multilingual PDF rendering for Laravel.

**Your HTML. Your Design. Your Language. Your PDF.**

MidadPDF combines a browser-based Node.js PDF engine with a Laravel integration package. It supports Arabic RTL and English LTR documents, modern HTML/CSS, custom fonts, reusable templates, and PDF preview.

> Status: Version 0.1.0 is under release validation. Public packages are not yet published.

## Packages

| Package | Purpose |
| --- | --- |
| `@midadpdf/core` | Node.js PDF rendering engine and CLI |
| `midadpdf/laravel` | Laravel integration, templates, and preview |

## Requirements

- PHP 8.2 or newer
- Laravel 10, 11, or 12
- Node.js 22 or newer
- Chromium available through Puppeteer
- Composer and npm

## Installation

Once both packages are published, install them inside your Laravel application:

```bash
composer require midadpdf/laravel
npm install @midadpdf/core
```

Until public distribution is available, use local development packages or configured package repositories.

Laravel automatically discovers the MidadPDF service provider.

## Quick Start

Generate a PDF from HTML:

```php
use MidadPDF\Facades\PDF;

$pdf = PDF::loadHTML('<h1>Hello MidadPDF</h1>')
    ->format('A4')
    ->margin(15)
    ->output();
```

Generate an Arabic RTL document:

```php
use MidadPDF\Facades\PDF;

return PDF::loadHTML(
    '<h1>مرحباً بكم في مداد</h1><p>مستند عربي</p>'
)
    ->language('ar')
    ->direction('rtl')
    ->format('A4')
    ->download('arabic-document.pdf');
```

Generate a PDF from a Laravel Blade view:

```php
return PDF::loadView('invoices.show', [
    'invoice' => $invoice,
])->download('invoice.pdf');
```

## Configuration

Publish the configuration:

```bash
php artisan vendor:publish --tag=midadpdf-config
```

The default Node engine location is:

```text
node_modules/@midadpdf/core/dist/cli.js
```

Optional environment variables:

```dotenv
MIDADPDF_NODE_BINARY=node
MIDADPDF_ENGINE_PATH=/absolute/path/to/cli.js
MIDADPDF_CHROME_PATH=/absolute/path/to/chrome
```

The Node rendering timeout defaults to 30,000 milliseconds. The Laravel process timeout defaults to 180 seconds.

## Features

- HTML and modern CSS rendering through Chromium
- Arabic RTL and English LTR documents
- Custom font registration
- A3, A4, A5, Letter, Legal, and custom paper sizes
- Portrait and landscape orientation
- Headers, footers, and page numbers
- Laravel Blade integration
- Reusable and customizable templates
- PDF download, inline streaming, and filesystem saving
- Resource diagnostics and strict resource handling
- Offline PDF preview viewer with PDF.js
- Local rendering without a mandatory database

## Documentation

See [Laravel integration documentation](packages/laravel/README.md) for detailed usage, templates, fonts, saving, diagnostics, and preview.

## Development

Build and test the Node engine:

```bash
npm ci
npm run build --workspace @midadpdf/core
npm run typecheck --workspace @midadpdf/core
npm run test --workspace @midadpdf/core
```

## Known compatibility note

Some PDF text extractors may return Arabic presentation-form characters for connected Arabic text. Visual rendering is unaffected in the tested documents. Unicode NFKC normalization restored the tested phrases, but exact-text search and copying may vary between PDF readers.

## License

MidadPDF is released under the MIT License. See [LICENSE](LICENSE).

Bundled third-party fonts and viewer assets retain their respective licenses.
