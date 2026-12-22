import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { assembleHistory, changesBetween } from '../src/lib/versions.mjs';

const first = { id: 'essay/1', body: 'One.\n\nTwo.\n\nThree.', data: {
  version: 1, date: new Date('2026-12-22'), title: 'An essay', description: 'The premise.'
}};
const current = { id: 'essay', body: 'One.\n\nRevised.\n\nThree.', data: {
  ...first.data, version: 2, updated: first.data.date, change: 'Revised paragraph two.'
}};

test('same-day revisions stay distinct and show only the changed text', () => {
  const h = assembleHistory([current], [first]);
  assert.deepEqual(h.get('essay'), [first, current]);
  assert.deepEqual(changesBetween(first, current), [
    { type: 'Before', text: 'Two.' }, { type: 'After', text: 'Revised.' },
  ]);
  assert.deepEqual(changesBetween(first, first), []);
  assert.equal(assembleHistory([{...first, id: 'essay'}], []).get('essay').length, 1);
});

test('detect broken history before shipping', () => {
  assert.throws(() => assembleHistory([current], []), /Missing/);
  assert.throws(() => assembleHistory([current], [first, first]), /duplicate/);
  assert.throws(() => assembleHistory([], [first]), /Misplaced/);
  assert.throws(() => assembleHistory([{...current, data: {...current.data, change: ''}}], [first]), /summary/);
  assert.throws(() => assembleHistory([{...current, data: {...current.data, updated: new Date('2025-01-01')}}], [first]), /dates/);
});

test('revision command archives the committed copy and preserves edits in progress', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'essay-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (cmd, args) => execFileSync(cmd, args, { cwd, stdio: 'pipe' });
  const file = join(cwd, 'src/content/writing/example.md');
  const old = '---\ntitle: Test\ndate: 2026-01-01\n---\nOriginal\n';
  mkdirSync(join(cwd, 'src/content/writing'), { recursive: true });
  writeFileSync(file, old);
  run('git', ['init', '-q']);
  run('git', ['add', '.']);
  run('git', ['-c','user.name=Test','-c','user.email=example@example.org','-c','commit.gpgsign=false','commit','-qm','test']);
  writeFileSync(file, old.replace('Original', 'Changed'));
  const args = [resolve('scripts/revise.mjs'), 'example', 'New example'];
  run(process.execPath, args);
  const version = readFileSync(file, 'utf8');
  assert.equal(readFileSync(join(cwd, 'src/content/versions/example/1.md'), 'utf8'), old);
  assert.match(version, /version: 2\nupdated: \d{4}-\d\d-\d\d\nchange: "New example"\n---\nChanged/);
  assert.throws(() => run(process.execPath, args));
  assert.equal(readFileSync(file, 'utf8'), version);
});
