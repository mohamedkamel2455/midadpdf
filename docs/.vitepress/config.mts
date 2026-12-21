import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'MidadPDF',
  description: 'Open-source PDF generation for Node.js and Laravel',
  base: '/midadpdf/',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['meta', { name: 'theme-color', content: '#2563eb' }]
  ],

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/' },
          { text: 'Guide', link: '/en/guide' },
          { text: 'Examples', link: '/en/examples' },
          { text: 'GitHub', link: 'https://github.com/mohamedkamel2455/midadpdf' }
        ],
        sidebar: [
          {
            text: 'Documentation',
            items: [
              { text: 'Introduction', link: '/en/guide' },
              { text: 'Installation', link: '/en/installation' },
              { text: 'Quick Start', link: '/en/quick-start' },
              { text: 'Laravel', link: '/en/laravel' },
              { text: 'Examples', link: '/en/examples' }
            ]
          }
        ]
      }
    },
    ar: {
      label: 'العربية',
      lang: 'ar-SA',
      link: '/ar/',
      themeConfig: {
        nav: [
          { text: 'الرئيسية', link: '/ar/' },
          { text: 'الدليل', link: '/ar/guide' },
          { text: 'الأمثلة', link: '/ar/examples' },
          { text: 'GitHub', link: 'https://github.com/mohamedkamel2455/midadpdf' }
        ],
        sidebar: [
          {
            text: 'التوثيق',
            items: [
              { text: 'مقدمة', link: '/ar/guide' },
              { text: 'التثبيت', link: '/ar/installation' },
              { text: 'البدء السريع', link: '/ar/quick-start' },
              { text: 'Laravel', link: '/ar/laravel' },
              { text: 'الأمثلة', link: '/ar/examples' }
            ]
          }
        ],
        outline: { label: 'محتويات الصفحة' },
        docFooter: {
          prev: 'السابق',
          next: 'التالي'
        },
        returnToTopLabel: 'العودة للأعلى',
        sidebarMenuLabel: 'القائمة'
      }
    }
  },

  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/mohamedkamel2455/midadpdf'
      }
    ],
    search: {
      provider: 'local'
    },
    footer: {
      message: 'Open-source PDF generation',
      copyright: 'MidadPDF'
    }
  }
})
