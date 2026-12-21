# Laravel Integration

MidadPDF integrates with Laravel 10, 11 and 12 through its `PdfFactory` service.

::: warning Release status
The Composer and npm packages are not yet published. The examples below apply after installing both packages.
:::

## Requirements

- PHP 8.2 or newer.
- Laravel 10, 11 or 12.
- Node.js 22 or newer.
- The `midadpdf/laravel` Composer package.
- The `@midadpdf/core` npm package and a compatible Chromium browser.

See the [Installation Guide](/en/installation).

## Generate a PDF from HTML

Use Laravel dependency injection to resolve `PdfFactory`:

```php
<?php

namespace App\Http\Controllers;

use MidadPDF\PdfFactory;

class DocumentController extends Controller
{
    public function download(PdfFactory $pdf)
    {
        return $pdf->loadHTML(
            '<html><body><h1>Hello MidadPDF</h1></body></html>'
        )
        ->format('A4')
        ->download('document.pdf');
    }
}
```

## Generate a PDF from Blade

Create a Blade template at `resources/views/pdf/invoice.blade.php`:

```blade
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: sans-serif; }
        h1 { color: #17365d; }
    </style>
</head>
<body>
    <h1>{{ $title }}</h1>
    <p>{{ $description }}</p>
</body>
</html>
```

Then render the view:

```php
use MidadPDF\PdfFactory;

public function invoice(PdfFactory $pdf)
{
    return $pdf->loadView('pdf.invoice', [
        'title' => 'فاتورة',
        'description' => 'تم إنشاء هذه الفاتورة باستخدام MidadPDF',
    ])
    ->format('A4')
    ->language('ar')
    ->direction('rtl')
    ->margin(15)
    ->download('invoice.pdf');
}
```

When the document language is Arabic, the Laravel integration prepares its bundled Cairo font unless a custom default font is selected.

## Display in the browser

```php
return $pdf->loadView('pdf.invoice', $data)
    ->language('ar')
    ->direction('rtl')
    ->stream('invoice.pdf');
```

## Use the PDF preview viewer

```php
return $pdf->loadView('pdf.invoice', $data)
    ->language('ar')
    ->direction('rtl')
    ->preview('invoice.pdf', 'ar');
```

To publish the viewer assets:

```bash
php artisan vendor:publish --tag=midadpdf-viewer
```

## Save the document

Save to an absolute or application-defined filesystem path:

```php
$pdf->loadView('pdf.invoice', $data)
    ->save(storage_path('app/invoice.pdf'));
```

Or save to a configured Laravel filesystem disk:

```php
$pdf->loadView('pdf.invoice', $data)
    ->saveToDisk('local', 'invoices/invoice.pdf');
```

`saveToDisk()` writes the file with private visibility.

## Common options

| Method | Purpose |
| --- | --- |
| `format('A4')` | Select a supported page format |
| `orientation('landscape')` | Use landscape orientation |
| `language('ar')` | Set document language |
| `direction('rtl')` | Set text direction |
| `margin(15)` | Set 15 mm margins |
| `header($html)` | Add a header |
| `footer($html)` | Add a footer |
| `pageNumbers()` | Enable page numbering |
| `output()` | Return PDF bytes |
| `download('file.pdf')` | Return a download response |
| `stream('file.pdf')` | Return an inline response |
| `preview('file.pdf', 'ar')` | Open the PDF viewer |
| `save($path)` | Save to a filesystem path |
| `saveToDisk($disk, $path)` | Save to Laravel Storage |

## Configuration

Publish the configuration file:

```bash
php artisan vendor:publish --tag=midadpdf-config
```

Configure the Node.js executable and engine path using `MIDADPDF_NODE_BINARY` and `MIDADPDF_ENGINE_PATH` when necessary.
