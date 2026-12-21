# البدء السريع

في هذا الدليل سننشئ أول ملف PDF باستخدام محرك MidadPDF في Node.js.

::: warning قبل البدء
لم تُنشر حزمة npm رسمياً بعد. يمكن استخدام المثال بعد النشر أو داخل مشروع يحتوي بالفعل على `@midadpdf/core`.
:::

## 1. إنشاء ملف JavaScript

أنشئ ملفاً باسم `generate.mjs`:

```javascript id="q0lhaz"
import { MidadPDF } from '@midadpdf/core'

const pdf = new MidadPDF()

const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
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
  <h1>مرحباً بكم في MidadPDF</h1>
  <p>تم إنشاء هذا المستند باستخدام Node.js.</p>
</body>
</html>
`

const result = await pdf.save(html, 'example-ar.pdf', {
  format: 'A4',
  language: 'ar',
  direction: 'rtl',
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

## 2. تشغيل المثال

```bash id="8vj4rf"
node generate.mjs
```

سينشئ المحرك ملف `example-ar.pdf` داخل مجلد التشغيل الحالي.

::: tip الخطوط العربية
لضمان ظهور الحروف العربية بصورة صحيحة، استخدم خطاً يدعم العربية في بيئة التشغيل أو ضمّنه داخل HTML.
:::

## 3. إنشاء PDF دون حفظه

إذا كنت تحتاج إلى محتوى PDF في الذاكرة:

```javascript id="oacn3s"
const result = await pdf.render('<h1>Hello PDF</h1>', {
  format: 'A4'
})

console.log(result.buffer)
console.log(result.mimeType)
console.log(result.durationMs)
```

تعيد الدالة `render()` بيانات الملف وحجمه ونوعه والمدة المستغرقة في إنشائه.

## 4. أهم إعدادات التوليد

| الإعداد | الاستخدام |
| --- | --- |
| `format` | حجم الصفحة مثل A4 أو A3 |
| `language` | لغة المستند مثل `ar` |
| `direction` | اتجاه النص `rtl` أو `ltr` |
| `landscape` | الاتجاه الأفقي للصفحة |
| `margin` | هوامش الصفحة |
| `printBackground` | طباعة ألوان وخلفيات HTML |

## الخطوة التالية

تابع [دليل Laravel](/ar/laravel) أو انتقل إلى [الأمثلة](/ar/examples).
