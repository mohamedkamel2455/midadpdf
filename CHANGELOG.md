# Changelog

All notable changes to MidadPDF are documented here.

## 0.1.0 - Unreleased

Initial release candidate.

### Added

- Browser-based PDF rendering engine powered by Node.js and Chromium.
- Laravel integration for HTML and Blade view rendering.
- Arabic RTL and English LTR document support.
- Custom fonts, page formats, orientation, and margins.
- Headers, footers, and page numbering.
- Reusable Laravel document templates and branding options.
- PDF download, streaming, local saving, and filesystem disk support.
- Resource diagnostics and strict resource validation.
- Offline PDF.js viewer with pagination, zoom, printing, and downloading.
- Node CLI and TypeScript API.
- Automated tests and package build workflows.

### Release status

- Node and PHP-to-Node PDF generation validation completed.
- Independent Laravel 12 application installation and PDF generation tests completed successfully.
- Public npm and Composer publication pending.


### Known compatibility note

- Some PDF extractors return Arabic presentation-form characters. NFKC normalization restored the tested phrases; exact-text search and copying may vary by reader.
