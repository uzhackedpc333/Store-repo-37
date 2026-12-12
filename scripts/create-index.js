// Post-build script: creates dist/index.html SPA entry point for Netlify hosting
import fs from 'fs';
import path from 'path';

const dist = path.join(process.cwd(), 'dist');
const indexPath = path.join(dist, 'index.html');

// Pick the actual hashed asset names produced by the build
const cssFile = fs.readdirSync(dist).find(f => f.startsWith('styles-') && f.endsWith('.css')) ||
  fs.readdirSync(path.join(dist, 'assets')).find(f => f.startsWith('styles-') && f.endsWith('.css'));
const jsFile = fs.readdirSync(path.join(dist, 'assets')).find(f => f.startsWith('index-') && f.endsWith('.js'));

if (!jsFile) throw new Error('No index-*.js found in dist/assets');
if (!cssFile) throw new Error('No styles-*.css found in dist/assets');

const html = `<!DOCTYPE html>
<html lang="uz" data-tsd-source="/src/routes/__root.tsx:107:5">
<head data-tsd-source="/src/routes/__root.tsx:108:7">
<meta charSet="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<link rel="stylesheet" href="/assets/${cssFile}" data-precedence="default"/>
<title>Kirish · STORE CONTROL</title>
<meta name="description" content="Do‘kon egasi uchun himoyalangan kirish."/>
<meta property="og:title" content="STORE CONTROL"/>
<meta property="og:description" content="Do‘kon egasi uchun ichki savdo, ombor va moliya boshqaruv tizimi."/>
<meta property="og:type" content="website"/>
<meta name="twitter:card" content="summary_large_image"/>
</head>
<body>
<div id="__tanstack-router-context"></div>
<script type="module" src="/assets/${jsFile}"></script>
</body>
</html>
`;

fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(indexPath, html);
console.log(`Created ${indexPath} (css: ${cssFile}, js: ${jsFile})`);
