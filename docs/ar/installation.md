# التثبيت

يدعم **MidadPDF v0.1.0** تطبيقات Node.js ومشاريع Laravel.

::: warning حالة الإصدار
يجري تجهيز الحزمتين للنشر على npm وPackagist. أسماء الحزم أدناه هي الأسماء المخطط استخدامها عند النشر، ولا يعني ذلك أنها متاحة للتثبيت حالياً.
:::

## متطلبات التشغيل

| المكوّن | المتطلب |
| --- | --- |
| Node.js | الإصدار 22 أو أحدث |
| PHP | الإصدار 8.2 أو أحدث لتكامل Laravel |
| Laravel | الإصدارات 10 و11 و12 |
| المتصفح | Chromium المستخدم بواسطة Puppeteer |

## التثبيت في Node.js

بعد نشر الحزمة رسمياً على npm:

```bash
npm install @midadpdf/core
```

يستخدم المحرك Puppeteer لتحويل HTML إلى PDF. يجب توفير متصفح Chromium متوافق في بيئة التشغيل.

## التثبيت في Laravel

يتطلب تكامل Laravel تثبيت **حزمة Composer ومحرك Node.js معاً**.

بعد نشر الحزمتين رسمياً:

```bash
composer require midadpdf/laravel
npm install @midadpdf/core
```

تسجّل حزمة Laravel مزوّد الخدمة تلقائياً.

### إعدادات الحزمة

لنشر ملف الإعدادات:

```bash
php artisan vendor:publish --tag=midadpdf-config
```

المسار الافتراضي للمحرك:

```text
node_modules/@midadpdf/core/dist/cli.js
```

إذا كان المحرك في مسار مختلف، يمكن ضبط ملف `.env`:

```dotenv
MIDADPDF_NODE_BINARY=node
MIDADPDF_ENGINE_PATH=/absolute/path/to/cli.js
MIDADPDF_CHROME_PATH=/absolute/path/to/chrome
```

لا تحتاج إلى تحديد `MIDADPDF_CHROME_PATH` إلا عند استخدام مسار Chromium مخصص.

## الخطوة التالية

انتقل إلى [البدء السريع](/ar/quick-start) أو [دليل Laravel](/ar/laravel).
