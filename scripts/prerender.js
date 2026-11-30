import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ORIGIN = 'https://furkankoykiran.com.tr/Memoryze/';
const UPDATED = '2026-11-30'; // Meaningful public content change; never the build clock.
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function meta(html, key, value) {
  const pattern = new RegExp('(<meta\\s+(?:name|property)="' + key + '"[^>]*?content=")[^"]*(")', 'i');
  if (!pattern.test(html)) throw new Error('Missing metadata: ' + key);
  return html.replace(pattern, (_, prefix, suffix) => prefix + escape(value) + suffix);
}

export async function prerender(dist) {
  const template = await readFile(join(dist, 'index.html'), 'utf8');
  const structured = template.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!structured) throw new Error('The public metadata template has no JSON-LD.');
  const source = JSON.parse(structured[1]);
  const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
  const pages = [];
  for (const lang of ['en', 'tr']) {
    const data = JSON.parse(await readFile(resolve('src/locales/' + lang + '.json'), 'utf8')).landing;
    const url = ORIGIN + (lang === 'tr' ? 'tr/' : '');
    const path = '/Memoryze/' + (lang === 'tr' ? 'tr/' : '');
    const title = lang === 'tr' ? 'Memoryze — Aralıklı Tekrar ve Bilgi Kartları' : 'Memoryze — Spaced Repetition Learning';
    const description = lang === 'tr'
      ? 'Memoryze, bilgi kartlarını kümeler halinde düzenleyen ve aralıklı tekrar oturumlarını planlayan Türkçe ve İngilizce bir öğrenme uygulamasıdır.'
      : 'Memoryze organises flashcards into clusters and schedules spaced-repetition reviews, with an English and Turkish interface.';
    let html = template.replace('<html lang="en">', '<html lang="' + lang + '">')
      .replace(/<title>[\s\S]*?<\/title>/, '<title>' + escape(title) + '</title>')
      .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + url + '$2');
    for (const key of ['description', 'og:description', 'twitter:description']) html = meta(html, key, description);
    for (const key of ['og:title', 'twitter:title']) html = meta(html, key, title);
    html = meta(html, 'og:url', url);
    html = meta(html, 'og:locale', lang === 'tr' ? 'tr_TR' : 'en_US');
    html = meta(html, 'og:locale:alternate', lang === 'tr' ? 'en_US' : 'tr_TR');
    const graph = structuredClone(source);
    const app = graph['@graph'].find((x) => x['@type'] === 'WebApplication');
    app['@id'] = url + '#app';
    app.url = url;
    app.description = description;
    app.inLanguage = ['en', 'tr'];
    app.featureList = Object.values(data.features).map((x) => x.title);
    const faq = graph['@graph'].find((x) => x['@type'] === 'FAQPage');
    faq['@id'] = url + '#faq';
    faq.inLanguage = lang;
    faq.mainEntity = data.faq.items.map((item) => ({
      '@type': 'Question', name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    }));
    html = html.replace(structured[0], '<script type="application/ld+json">' +
      JSON.stringify(graph).replace(/</g, '\\u003c') + '</script>');
    const markup = await render(path, lang);
    if (!markup.includes(data.heroTitle)) throw new Error('SSR did not render the landing page: ' + lang);
    if (!html.includes('<div id="root"></div>')) throw new Error('Unexpected React mount template.');
    html = html.replace('<div id="root"></div>', '<div id="root" data-prerendered="true">' + markup + '</div>')
      .replace(/<noscript>[\s\S]*?<\/noscript>/, '')
      .replace('</head>', '<link rel="alternate" type="text/markdown" href="' + url + 'index.md" />\n</head>');
    const folder = lang === 'tr' ? join(dist, 'tr') : dist;
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'index.html'), html);
    const markdown = [
      '# ' + data.heroTitle, '', data.heroSubtitle, '', description, '',
      '## ' + (lang === 'tr' ? 'Özellikler' : 'Features'), '',
      ...Object.values(data.features).flatMap((x) => ['### ' + x.title, '', x.desc, '']),
      '## ' + data.faq.title, '',
      ...data.faq.items.flatMap((x) => ['### ' + x.question, '', x.answer, '']),
      '[GitHub](https://github.com/furkankoykiran/Memoryze)', '',
    ].join('\n');
    await writeFile(join(folder, 'index.md'), markdown);
    pages.push(url);
  }
  const privateShell = meta(template, 'robots', 'noindex, follow')
    .replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '<title>Memoryze — Account</title>');
  for (const route of ['auth', 'dashboard', 'update-password']) {
    await mkdir(join(dist, route), { recursive: true });
    await writeFile(join(dist, route, 'index.html'), privateShell);
  }
  await writeFile(join(dist, '404.html'), privateShell.replace(
    '<div id="root"></div>',
    '<div id="root"><h1>Page not found</h1><p><a href="/Memoryze/">Back to Memoryze</a></p></div>'
  ));
  await writeFile(join(dist, 'sitemap.xml'),
    '<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages.map((url) => '<url><loc>' + url + '</loc><lastmod>' + UPDATED + '</lastmod></url>').join('') + '</urlset>\n');
  await writeFile(join(dist, 'llms.txt'), [
    '# Memoryze', '', '> Flashcards, clusters and spaced-repetition review sessions.',
    '', '## Public documentation', '',
    '- [English overview](' + ORIGIN + 'index.md)',
    '- [Türkçe açıklama](' + ORIGIN + 'tr/index.md)',
    '- [Source code](https://github.com/furkankoykiran/Memoryze)',
    '', 'Account, dashboard, deck and review routes are private application surfaces, not public documentation.',
    'The MIT licence applies to the source code. This file does not expose user study data.', '',
  ].join('\n'));
}
