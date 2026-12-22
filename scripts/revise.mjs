// Run from the repo root, before or after editing the body of a tracked essay.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [slug, summary] = process.argv.slice(2);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '') || !summary?.trim()) {
  throw new Error('Usage: npm run revise -- essay-slug "What changed and why"');
}
const file = 'src/content/writing/' + slug + '.md';
const original = execFileSync('git', ['show', 'HEAD:' + file], { encoding: 'utf8' });
const current = readFileSync(file, 'utf8');

function parse(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n)/.exec(source);
  if (!match || /^externalUrl:/m.test(match[1])) throw new Error('Expected a local essay');
  const fields = match[1].split(/\r?\n/);
  const version = fields.find(s => s.startsWith('version:')) ?? 'version: 1';
  if (!/^version: [1-9]\d*$/.test(version)) throw new Error('Expected an integer version');
  return { fields, version: Number(version.slice(9)), text: source.slice(match[0].length) };
}

const { version } = parse(original);
const draft = parse(current);
if (draft.version !== version) throw new Error('This file already has an uncommitted revision');
const date = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());
const fields = draft.fields.filter(f => !/^(version|updated|change):/.test(f));
fields.push('version: ' + (version + 1), 'updated: ' + date, 'change: ' + JSON.stringify(summary.trim()));
const archive = 'src/content/versions/' + slug;
mkdirSync(archive, {recursive: true});
const snapshot = archive + '/' + version + '.md';
writeFileSync(snapshot, original, { flag: 'wx' });
writeFileSync(file, ['---', ...fields, '---'].join('\n') + draft.text);
console.log('Saved ' + snapshot + '. Finish editing ' + file + ' and commit both files together.');
