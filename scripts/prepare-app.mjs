import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#050505"><title>داعم المواهب</title></head>
<body style="margin:0;background:#050505;color:#f4e4b0;font:18px Tahoma,Arial,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center">
<div><p>جاري فتح منصة داعم المواهب للقرآن الكريم...</p><a href="https://abdodaim14-ai.github.io/-/" style="color:#f4d27c">فتح المنصة</a></div>
<script>location.replace('https://abdodaim14-ai.github.io/-/');</script></body></html>`);
console.log('Prepared Capacitor webDir fallback.');
