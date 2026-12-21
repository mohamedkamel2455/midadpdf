#!/usr/bin/env node

import { MidadPDF, MidadPDFError } from './index.js';

import type {
    RenderOptions,
    EngineOptions
} from './types.js';

const MAX_INPUT = 16 * 1024 * 1024;

interface RenderRequest {
    html: string;
    options?: RenderOptions;
    engine?: EngineOptions;
}

async function readInput(): Promise<string> {

    const chunks: Buffer[] = [];
    let size = 0;

    for await (const chunk of process.stdin) {

        const buffer = Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk);

        size += buffer.length;

        if (size > MAX_INPUT) {
            throw new MidadPDFError(
                'Request exceeds 16 MB.',
                'INPUT_TOO_LARGE'
            );
        }

        chunks.push(buffer);
    }

    return Buffer.concat(chunks).toString('utf8');
}

async function main(): Promise<void> {

    const command = process.argv[2] ?? 'render';

    if (command === '--version') {
        process.stdout.write('MidadPDF 0.1.0\n');
        return;
    }

    if (command === '--help') {
        process.stdout.write(
            'MidadPDF CLI\n' +
            'Usage: midadpdf render < request.json > document.pdf\n' +
            '       midadpdf --version\n'
        );
        return;
    }

    if (command !== 'render') {
        throw new MidadPDFError(
            'Unknown command.',
            'INVALID_COMMAND'
        );
    }

    const input = await readInput();

    let request: RenderRequest;

    try {
        request = JSON.parse(input);
    } catch {
        throw new MidadPDFError(
            'Invalid JSON input.',
            'INVALID_JSON'
        );
    }

    if (
        !request ||
        typeof request !== 'object' ||
        typeof request.html !== 'string'
    ) {
        throw new MidadPDFError(
            'A valid HTML string is required.',
            'INVALID_REQUEST'
        );
    }

    if (
        request.options !== undefined &&
        (
            request.options === null ||
            typeof request.options !== 'object' ||
            Array.isArray(request.options)
        )
    ) {
        throw new MidadPDFError(
            'Invalid render options.',
            'INVALID_OPTIONS'
        );
    }

    if (request.engine !== undefined) {
        throw new MidadPDFError(
            'Engine configuration must be provided by the host.',
            'INVALID_ENGINE_OPTIONS'
        );
    }

    const engine = new MidadPDF({
        executablePath:
            process.env.MIDADPDF_CHROME_PATH || undefined
    });

    const result = await engine.render(
        request.html,
        request.options ?? {}
    );

    if (result.diagnostics) {
        await new Promise<void>((resolve, reject) => {
            process.stderr.write(
                'MIDADPDF_DIAGNOSTICS_V1 '
                + JSON.stringify(result.diagnostics)
                + '\n',
                error => error ? reject(error) : resolve()
            );
        });
    }


    await new Promise<void>((resolve, reject) => {
        process.stdout.write(result.buffer, error => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
}

main().catch(error => {

    const response = {
        success: false,
        code: error instanceof MidadPDFError
            ? error.code
            : 'UNKNOWN_ERROR',
        message: error instanceof Error
            ? error.message
            : 'Unexpected rendering error.'
    };

    process.stderr.write(
        JSON.stringify(response) + '\n'
    );

    process.exitCode = 1;
});
