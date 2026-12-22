import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases, rules, summarize } from '../src/lib/treatments.mjs';

test('each highlighted phrase occurs once in its own note', () => {
  assert.equal(cases.length, 3);
  for (const item of cases) {
    assert.equal(item.notes.length, 6);
    for (const note of item.notes) {
      assert.ok(note.evidence && note.label);
      assert.equal(note.text.split(note.evidence).length, 2);
    }
  }
});

test('the two-visit threshold is evaluated for each wound, not across the full chart', () => {
  assert.deepEqual(rules.map(summarize), [
    { counts: [5, 5, 4], eligible: 3 },
    { counts: [3, 2, 1], eligible: 2 },
    { counts: [2, 1, 1], eligible: 1 },
  ]);
});

test('plans, denials, prior visits and another wound are not current applications', () => {
  const [mention, use, clinic] = rules;
  for (const note of [cases[0].notes[0], cases[0].notes[4], cases[1].notes[0], cases[2].notes[2]]) {
    assert.equal(mention.matches(note), true);
    assert.equal(use.matches(note), false);
    assert.equal(clinic.matches(note), false);
  }
  assert.equal(use.matches(cases[1].notes[4]), true);
  assert.equal(clinic.matches(cases[1].notes[4]), false);
});
