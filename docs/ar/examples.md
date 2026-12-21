<script setup>
import { withBase } from 'vitepress'
</script>

# معرض الأمثلة

تعرّف على مخرجات **MidadPDF** الحقيقية. جميع الصور أدناه مأخوذة مباشرة من ملفات PDF أنشأها المحرك، وليست تصاميم توضيحية.

يمكنك فتح ملف PDF الأصلي لكل مثال لمعاينة الجودة والتنسيق.

<div class="midad-examples-grid">
<div class="midad-example-card">
  <a :href="withBase('/examples/arabic-document.pdf')" target="_blank" rel="noopener noreferrer" aria-label="مستند عربي">
    <img :src="withBase('/examples/arabic-document.png')" alt="مستند عربي" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>مستند عربي</h3>
    <p>عرض النصوص العربية باتجاه RTL</p>
    <a :href="withBase('/examples/arabic-document.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/english-document.pdf')" target="_blank" rel="noopener noreferrer" aria-label="مستند إنجليزي">
    <img :src="withBase('/examples/english-document.png')" alt="مستند إنجليزي" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>مستند إنجليزي</h3>
    <p>مستند باللغة الإنجليزية واتجاه LTR</p>
    <a :href="withBase('/examples/english-document.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/arabic-financial.pdf')" target="_blank" rel="noopener noreferrer" aria-label="جدول مالي عربي">
    <img :src="withBase('/examples/arabic-financial.png')" alt="جدول مالي عربي" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>جدول مالي عربي</h3>
    <p>تقرير مالي عربي بجداول منظمة</p>
    <a :href="withBase('/examples/arabic-financial.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/dashboard.pdf')" target="_blank" rel="noopener noreferrer" aria-label="لوحة مؤشرات">
    <img :src="withBase('/examples/dashboard.png')" alt="لوحة مؤشرات" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>لوحة مؤشرات</h3>
    <p>لوحة مؤشرات تحتوي على رسوم بيانية</p>
    <a :href="withBase('/examples/dashboard.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/bar-chart.pdf')" target="_blank" rel="noopener noreferrer" aria-label="رسم بياني بالأعمدة">
    <img :src="withBase('/examples/bar-chart.png')" alt="رسم بياني بالأعمدة" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>رسم بياني بالأعمدة</h3>
    <p>رسم بياني بالأعمدة داخل PDF</p>
    <a :href="withBase('/examples/bar-chart.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/arabic-header.pdf')" target="_blank" rel="noopener noreferrer" aria-label="ترويسة عربية احترافية">
    <img :src="withBase('/examples/arabic-header.png')" alt="ترويسة عربية احترافية" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>ترويسة عربية احترافية</h3>
    <p>ترويسة احترافية لمستند عربي</p>
    <a :href="withBase('/examples/arabic-header.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/english-header.pdf')" target="_blank" rel="noopener noreferrer" aria-label="ترويسة إنجليزية احترافية">
    <img :src="withBase('/examples/english-header.png')" alt="ترويسة إنجليزية احترافية" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>ترويسة إنجليزية احترافية</h3>
    <p>ترويسة احترافية لمستند إنجليزي</p>
    <a :href="withBase('/examples/english-header.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/long-table.pdf')" target="_blank" rel="noopener noreferrer" aria-label="جدول طويل">
    <img :src="withBase('/examples/long-table.png')" alt="جدول طويل" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>جدول طويل</h3>
    <p>جدول طويل يمتد عبر صفحات PDF</p>
    <a :href="withBase('/examples/long-table.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
<div class="midad-example-card">
  <a :href="withBase('/examples/mixed-languages.pdf')" target="_blank" rel="noopener noreferrer" aria-label="لغات متعددة">
    <img :src="withBase('/examples/mixed-languages.png')" alt="لغات متعددة" loading="lazy" />
  </a>
  <div class="midad-example-content">
    <h3>لغات متعددة</h3>
    <p>عرض عدة لغات داخل مستند واحد</p>
    <a :href="withBase('/examples/mixed-languages.pdf')" target="_blank" rel="noopener noreferrer">فتح ملف PDF الأصلي ↗</a>
  </div>
</div>
</div>
