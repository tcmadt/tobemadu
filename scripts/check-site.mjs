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
  '/writing/ai-and-2222-diabetic-foot-ulcers/', '/projects/treatment-history/', '/projects/clinical-data/',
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
const draftIndex = pages.get('/writing/drafts/');
const review = pages.get('/evidence-review/');
assert.ok(review && review.includes('id="review"') && review.includes('id="consulting"'));
const healthcare = pages.get('/projects/clinical-data/');
assert.ok(home.includes(base + '/projects/clinical-data/'));
assert.ok(healthcare.includes(base + '/evidence-review/'));
assert.ok(review.includes(base + '/projects/clinical-data/'));
for (const id of ['clinical', 'sales', 'rwe', 'heor']) assert.ok(healthcare.includes('data-report="' + id + '"'));
for (const id of ['facility', 'pathways', 'data', 'consulting']) assert.ok(healthcare.includes('id="' + id + '"'));
assert.ok(healthcare.includes('Fictional data'));
assert.ok(draftIndex?.includes('noindex'));
assert.ok(pages.get('/writing/').includes('Compared to what?'));

for (const [route, html] of pages) {
  const match = /^\/writing\/([^/]+)\/versions\/(\d+)\/$/.exec(route);
  if (!match) continue;
  const [, slug, version] = match;
  const latest = '/writing/' + slug + '/';
  const current = pages.get(latest);
  assert.ok(html.includes('noindex'), 'Pinned version needs noindex ' + route);
  assert.ok(html.includes('href="' + base + latest + '"'), 'Missing return link ' + route);
  assert.ok(current?.includes('href="' + base + route + '"'), 'Missing history link ' + route);
  const mail = [...html.matchAll(/href="mailto:([^"]+)"/g)].map(m => decodeURIComponent(m[1]));
  assert.ok(mail.some(href => href.includes(base + route)), 'Feedback is missing the edition URL ' + route);
  if (current.includes('noindex')) {
    assert.ok(draftIndex.includes('href="' + base + latest + '"'), 'Missing draft ' + latest);
  }
  if (Number(version) > 1) assert.ok(html.includes('Version history'));
}
const workflow = '/writing/rethinking-ai-assisted-analytics-workflows/';
assert.ok(pages.get(workflow + 'versions/1/').includes('Rethinking AI-Assisted Analytics Workflows'));
assert.ok(pages.get(workflow + 'versions/2/').includes('Compare versions 1 and 2'));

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
