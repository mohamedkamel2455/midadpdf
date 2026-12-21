import type { ResourceDiagnostics } from './resource-inspector.js';

export type PageFormat =
    | 'A3'
    | 'A4'
    | 'A5'
    | 'Letter'
    | 'Legal';

export type DocumentDirection = 'rtl' | 'ltr' | 'auto';

export interface PageMargins {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
}

export interface RenderOptions {
    strictResources?: boolean;
    resourceDiagnostics?: boolean;
    format?: PageFormat;
    width?: string;
    height?: string;
    landscape?: boolean;
    direction?: DocumentDirection;
    language?: string;
    margin?: PageMargins;
    printBackground?: boolean;
    preferCSSPageSize?: boolean;
    headerTemplate?: string;
    footerTemplate?: string;
    displayHeaderFooter?: boolean;
    timeout?: number;
}

export interface EngineOptions {
    executablePath?: string;
}

export interface RenderResult {
    diagnostics?: ResourceDiagnostics;
    buffer: Buffer;
    size: number;
    mimeType: 'application/pdf';
    durationMs: number;
}
