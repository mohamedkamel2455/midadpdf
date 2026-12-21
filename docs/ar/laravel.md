# استخدام MidadPDF مع Laravel

تتكامل حزمة **MidadPDF** مع Laravel 10 و11 و12 من خلال خدمة `PdfFactory`.

::: warning حالة النشر
لم تُنشر حزمتا Composer وnpm رسمياً بعد. الأمثلة التالية مخصصة للاستخدام بعد تثبيت الحزمتين.
:::

## المتطلبات

- PHP 8.2 أو أحدث.
- Laravel 10 أو 11 أو 12.
- Node.js 22 أو أحدث.
- حزمة Composer باسم `midadpdf/laravel`.
- محرك npm باسم `@midadpdf/core` مع متصفح Chromium متوافق.

راجع [دليل التثبيت](/ar/installation).

## إنشاء PDF من HTML

يمكن استخدام `PdfFactory` مباشرة داخل Controller عن طريق Dependency Injection:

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

## إنشاء PDF من Blade

أنشئ الملف `resources/views/pdf/invoice.blade.php`:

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

ثم استدعِ القالب من Controller:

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

عند اختيار اللغة العربية، تجهز حزمة Laravel خط Cairo المرفق معها تلقائياً، ما لم يتم تحديد خط افتراضي مخصص.

## عرض PDF داخل المتصفح

```php
return $pdf->loadView('pdf.invoice', $data)
    ->language('ar')
    ->direction('rtl')
    ->stream('invoice.pdf');
```

## استخدام عارض PDF

```php
return $pdf->loadView('pdf.invoice', $data)
    ->language('ar')
    ->direction('rtl')
    ->preview('invoice.pdf', 'ar');
```

لنشر ملفات العارض:

```bash
php artisan vendor:publish --tag=midadpdf-viewer
```

## حفظ ملف PDF

للحفظ في مسار محدد:

```php
$pdf->loadView('pdf.invoice', $data)
    ->save(storage_path('app/invoice.pdf'));
```

وللحفظ باستخدام Laravel Storage:

```php
$pdf->loadView('pdf.invoice', $data)
    ->saveToDisk('local', 'invoices/invoice.pdf');
```

تحفظ الدالة `saveToDisk()` الملف بصلاحية وصول خاصة `private`.

## أهم الدوال المتاحة

| الدالة | الاستخدام |
| --- | --- |
| `format('A4')` | تحديد حجم الصفحة |
| `orientation('landscape')` | اختيار الاتجاه الأفقي |
| `language('ar')` | تحديد لغة المستند |
| `direction('rtl')` | تحديد اتجاه الكتابة |
| `margin(15)` | ضبط الهوامش بالملليمتر |
| `header($html)` | إضافة ترويسة |
| `footer($html)` | إضافة تذييل |
| `pageNumbers()` | ترقيم الصفحات |
| `output()` | الحصول على محتوى PDF |
| `download('file.pdf')` | تنزيل الملف |
| `stream('file.pdf')` | عرضه مباشرة في المتصفح |
| `preview('file.pdf', 'ar')` | عرضه داخل عارض MidadPDF |
| `save($path)` | حفظ الملف في مسار |
| `saveToDisk($disk, $path)` | حفظه في Laravel Storage |

## إعدادات Laravel

لنشر ملف إعدادات الحزمة:

```bash
php artisan vendor:publish --tag=midadpdf-config
```

يمكن ضبط `MIDADPDF_NODE_BINARY` و`MIDADPDF_ENGINE_PATH` إذا كانت مسارات Node.js أو المحرك مختلفة عن الإعدادات الافتراضية.
