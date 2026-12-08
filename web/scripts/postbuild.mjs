// After `astro build`: write robots.txt and llms.txt with the real domain (SITE_URL), and copy the root .htaccess.
import { readFileSync, writeFileSync } from 'node:fs';
const SITE = (process.env.SITE_URL || 'https://arcanum.example').replace(/\/$/, '');
const dist = new URL('../dist/', import.meta.url), tpl = new URL('../seo/', import.meta.url);
for (const f of ['robots.txt', 'llms.txt']) writeFileSync(new URL(f, dist), readFileSync(new URL(f, tpl), 'utf8').replaceAll('https://arcanum.example', SITE));
writeFileSync(new URL('.htaccess', dist), readFileSync(new URL('htaccess', tpl), 'utf8'));
console.log('postbuild: robots.txt, llms.txt, .htaccess →', SITE);
