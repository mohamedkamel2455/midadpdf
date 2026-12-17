<?php

declare(strict_types=1);

$root = dirname(__DIR__, 2);

$cli = $root . '/packages/core/dist/cli.js';

$request = json_encode([
    'html' => '
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #17365d;
                }

                h1 {
                    font-size: 32px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                td, th {
                    padding: 15px;
                    border: 1px solid #ddd;
                }

                th {
                    background: #e8edf4;
                }
            </style>
        </head>
        <body>
            <h1>MidadPDF</h1>
            <h2>اختبار الاتصال بين PHP ومحرك مداد</h2>

            <table>
                <tr>
                    <th>التقنية</th>
                    <th>الحالة</th>
                </tr>
                <tr>
                    <td>PHP</td>
                    <td>Connected</td>
                </tr>
                <tr>
                    <td>Node.js</td>
                    <td>Connected</td>
                </tr>
                <tr>
                    <td>Chromium</td>
                    <td>Rendering</td>
                </tr>
            </table>

            <p dir="ltr">
                Your HTML. Your Design.
                Your Language. Your PDF.
            </p>
        </body>
        </html>
    ',
    'options' => [
        'format' => 'A4',
        'language' => 'ar',
        'direction' => 'rtl',
        'printBackground' => true,
    ],
], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

$output = $root . '/output/midadpdf-php-test.pdf';
$errorFile = tempnam(sys_get_temp_dir(), 'midadpdf-');

if ($errorFile === false) {
    throw new RuntimeException('Cannot create error file.');
}

$descriptors = [
    0 => ['pipe', 'r'],
    1 => ['file', $output, 'w'],
    2 => ['file', $errorFile, 'w'],
];

try {

    $process = proc_open(
        ['node', $cli, 'render'],
        $descriptors,
        $pipes,
        $root
    );

    if (!is_resource($process)) {
        throw new RuntimeException(
            'Unable to start MidadPDF.'
        );
    }

    fwrite($pipes[0], $request);
    fclose($pipes[0]);

    $exitCode = proc_close($process);

    $errors = file_get_contents($errorFile);

    if ($exitCode !== 0) {
        throw new RuntimeException(
            'Rendering failed: ' . $errors
        );
    }

    $pdf = file_get_contents($output);

    if ($pdf === false || !str_starts_with($pdf, '%PDF-')) {
        throw new RuntimeException('Invalid PDF output.');
    }

    echo str_repeat('=', 60) . PHP_EOL;
    echo "SUCCESS: PHP CONNECTED TO MIDADPDF" . PHP_EOL;
    echo "SUCCESS: JSON REQUEST PROCESSED" . PHP_EOL;
    echo "SUCCESS: BINARY PDF RECEIVED" . PHP_EOL;
    echo "SUCCESS: PDF HEADER VALIDATED" . PHP_EOL;
    echo "SIZE: " . strlen($pdf) . " bytes" . PHP_EOL;
    echo "FILE: " . $output . PHP_EOL;
    echo str_repeat('=', 60) . PHP_EOL;

} finally {
    unlink($errorFile);
}
