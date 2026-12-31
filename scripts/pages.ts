// Writes a file for every page, so GitHub Pages can answer a shared link or a reload with the right title.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PAGES } from '../src/routes.ts';

const home = readFileSync('dist/index.html', 'utf8');
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

for (const { path, title, description } of PAGES) {
  if (path !== '/') {
    mkdirSync(`dist${path}`, { recursive: true });
    writeFileSync(`dist${path}/index.html`, home
      .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)} | TableMark Conference</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, (_, start: string) => start + escape(description)));
  }
}
writeFileSync('dist/404.html', home);
console.log(`Wrote ${PAGES.length} pages`);
