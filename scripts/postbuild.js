#!/usr/bin/env node

/**
 * Finish the GitHub Pages artifact: public EN/TR pages are prerendered.
 * Known account routes receive a noindex shell; genuinely unknown paths keep
 * HTTP 404 with the same hashed application bundle. No private data is rendered.
 */

import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { prerender } from './prerender.js';

const DIST = resolve('dist');

async function main() {
  await prerender(DIST);
  await writeFile(resolve(DIST, '.nojekyll'), '');
  console.log('Prerendered EN/TR public pages; wrote noindex account routes, fallback and discovery files.');
}

main().catch((error) => {
  console.error(`Post-build failed: ${error.message}`);
  process.exitCode = 1;
});
