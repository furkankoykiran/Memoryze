#!/usr/bin/env node

/**
 * Verify the deployable output after `vite build`. Fails the build when the
 * document metadata, discovery files or hashed assets are missing, so a broken
 * bundle never reaches GitHub Pages.
 */

import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';

const DIST = resolve('dist');
const read = (file) => fs.readFile(resolve(DIST, file), 'utf8');
const exists = (file) =>
  fs
    .access(resolve(DIST, file))
    .then(() => true)
    .catch(() => false);

async function main() {
  const html = await read('index.html');
  const problems = [];
  for (const [language, file] of [['en', 'index.html'], ['tr', 'tr/index.html']]) {
    const page = await read(file);
    const translations = JSON.parse(await fs.readFile(resolve('src/locales/' + language + '.json'), 'utf8'));
    if (!page.includes('<html lang="' + language + '">')) problems.push(file + ': language does not match URL');
    if (!page.includes('data-prerendered="true"') || !page.includes('<main')) {
      problems.push(file + ': public content is not prerendered');
    }
    if (!page.includes(translations.landing.heroTitle)) problems.push(file + ': public heading is missing');
    for (const item of translations.landing.faq.items) {
      const body = page.split('</head>')[1] || '';
      if (!body.includes(item.question) || !body.includes(item.answer)) {
        problems.push(file + ': structured FAQ must also appear in the visible HTML');
      }
    }
    const canonical = 'https://furkankoykiran.com.tr/Memoryze/' + (language === 'tr' ? 'tr/' : '');
    if (!page.includes('rel="canonical" href="' + canonical + '"')) problems.push(file + ': wrong canonical');
    if (!page.includes('hreflang="tr" href="https://furkankoykiran.com.tr/Memoryze/tr/"')) {
      problems.push(file + ': Turkish alternate URL is missing');
    }
  }
  for (const file of ['auth/index.html', 'dashboard/index.html', 'update-password/index.html', '404.html']) {
    const page = await read(file);
    if (!/name="robots" content="noindex, follow"/.test(page)) problems.push(file + ': must be noindex');
    if (page.includes('FAQPage') || page.includes('rel="canonical"')) {
      problems.push(file + ': account/fallback must not inherit public FAQ or canonical');
    }
  }

  if (!html.includes('<html lang="en">')) problems.push('document language must be English');
  if (!/<title>[^<]{10,}<\/title>/.test(html)) problems.push('title is missing');
  if (!/name="description"[\s\S]{0,120}content="[^"]{50,}"/.test(html)) {
    problems.push('meta description is missing');
  }
  if (!html.includes('rel="canonical" href="https://furkankoykiran.com.tr/Memoryze/"')) {
    problems.push('canonical URL is missing or wrong');
  }
  if (!html.includes('property="og:image" content="https://furkankoykiran.com.tr/Memoryze/og-image.png"')) {
    problems.push('Open Graph image is missing or not absolute');
  }
  if (!html.includes('application/ld+json')) problems.push('JSON-LD is missing');
  if (!html.includes('WebApplication')) problems.push('WebApplication schema is missing');
  if (!html.includes('/Memoryze/assets/')) problems.push('asset URLs do not use the /Memoryze/ base path');

  const required = [
    '404.html',
    'auth/index.html',
    'dashboard/index.html',
    'update-password/index.html',
    'tr/index.html',
    'tr/index.md',
    'index.md',
    '.nojekyll',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'ai.txt',
    'manifest.webmanifest',
    '.well-known/security.txt',
    'favicon-64.png',
    'og-image.png',
  ];
  const checks = await Promise.all(required.map(exists));
  required.forEach((file, index) => {
    if (!checks[index]) problems.push(`dist/${file} is missing`);
  });

  const asset = html.match(/src="\/Memoryze\/assets\/[^"]+\.js"/);
  if (!asset) {
    problems.push('no hashed JavaScript entry found in dist/index.html');
  } else {
    const path = asset[0].match(/assets\/[^"]+\.js/)[0];
    if (!(await exists(path))) problems.push(`referenced asset does not exist: ${path}`);
  }

  if (problems.length > 0) {
    throw new Error(`Build verification failed:\n- ${problems.join('\n- ')}`);
  }

  console.log('Verified dist: metadata, discovery files and hashed assets are present.');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
