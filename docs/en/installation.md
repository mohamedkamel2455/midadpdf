# Installation

MidadPDF v0.1.0 supports Node.js applications and Laravel projects.

::: warning Release status
The npm and Packagist packages are being prepared for publication. The package names below are reserved for the planned release; do not assume they are available yet.
:::

## Requirements

| Component | Requirement |
| --- | --- |
| Node.js | Version 22 or newer |
| PHP | Version 8.2 or newer (Laravel integration) |
| Laravel | Version 10, 11 or 12 |
| Browser | Chromium, used by Puppeteer |

## Node.js

After the official npm release, install the core package:

```bash
npm install @midadpdf/core
```

The engine uses Puppeteer to render HTML into PDF. Ensure that a compatible Chromium browser is available to the runtime.

## Laravel

Laravel integration requires **both** the Composer package and the Node.js engine.

After both packages have been published:

```bash
composer require midadpdf/laravel
npm install @midadpdf/core
```

The Laravel package automatically registers its service provider.

### Configuration

Publish the Laravel configuration:

```bash
php artisan vendor:publish --tag=midadpdf-config
```

The default engine path is:

```text
node_modules/@midadpdf/core/dist/cli.js
```

If your installation uses a different location, configure the `.env` file:

```dotenv
MIDADPDF_NODE_BINARY=node
MIDADPDF_ENGINE_PATH=/absolute/path/to/cli.js
MIDADPDF_CHROME_PATH=/absolute/path/to/chrome
```

Only set `MIDADPDF_CHROME_PATH` when you need to specify a Chromium executable manually.

## Next steps

Continue with the [Quick Start](/en/quick-start) or the [Laravel Guide](/en/laravel).
