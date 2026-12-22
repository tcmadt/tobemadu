// Run after Astro builds. Test actual output for both domain-root and project-site builds.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const files = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html'));
const pages = new Map(files.map(file => [
  '/' + file.replaceAll('\\', '/').replace(/index\.html$/, ''),
  readFileSync(join('dist', file), 'utf8'),
]));
const expected = [
  '/', '/writing/', '/writing/rethinking-ai-assisted-analytics-workflows/',
  '/writing/ai-and-2222-diabetic-foot-ulcers/', '/projects/treatment-history/',
];
for (const path of expected) assert.ok(pages.has(path), 'Missing page ' + path);
const home = pages.get('/');
for (const id of ['writing', 'projects', 'publications', 'work', 'contact']) {
  assert.ok(home.includes('id="' + id + '"'), 'Missing section ' + id);
}
assert.ok(home.indexOf('id="writing"') < home.indexOf('id="work"'));
assert.equal(home.match(/data-copy-email=/g)?.length, 2);
assert.ok(home.includes('https://possible-reality.com/'));
assert.ok(home.includes('https://tcmadt.github.io/coin-history-research/'));
assert.ok(!home.includes('Editorial pieces on LinkedIn'));
assert.ok(pages.get('/writing/').includes('https://dyaspora.substack.com/p/what-bitcoin-taught-me-about-ai'));
for (const [path, html] of pages) {
  assert.equal(html.match(/<h1(?:\s|>)/g)?.length, 1, path + ' needs one page heading');
  assert.ok(html.includes('Tobé Madu'), 'Missing byline on ' + path);
  for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (!ref.startsWith('/') && !ref.startsWith('#')) continue;
    const url = new URL(ref, 'https://example.org' + base + path);
    assert.ok(url.pathname.startsWith(base + '/'), path + ' escaped base path with ' + ref);
    const local = url.pathname.slice(base.length);
    const page = pages.get(local);
    assert.ok(page || existsSync(join('dist', local)), path + ' links to missing ' + ref);
    if (url.hash) {
      assert.ok(page?.includes('id="' + url.hash.slice(1) + '"'), path + ' links to missing anchor ' + ref);
    }
  }
}
console.log('Verified ' + pages.size + ' pages under ' + base + '/');
