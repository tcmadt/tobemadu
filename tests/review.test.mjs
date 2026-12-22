import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess, checks, example, questions } from '../src/lib/review.mjs';

test('the same registry supports a count but leaves two different research gaps', () => {
  assert.deepEqual(questions.map(q => assess(q, example).open), [
    ['followup', 'baseline'], [], ['return'],
  ]);
  assert.match(assess(questions[1], example).status, /pilot/);
});

test('all checklist states report only relevant gaps and prioritize permission', () => {
  const keys = Object.keys(checks);
  for (const q of questions) {
    assert.ok(q.needs.every(k => keys.includes(k)) && q.needs.includes('rights'));
    for (let bits = 0; bits < 2 ** keys.length; bits++) {
      const chosen = keys.filter((_, i) => (bits & (1 << i)) !== 0);
      const result = assess(q, chosen);
      const match = chosen.filter(key => q.needs.includes(key));
      assert.equal(result.open.length, q.needs.length - match.length);
      assert.ok(result.open.every(k => q.needs.includes(k) && !chosen.includes(k)));
      assert.equal(result.actions.length, result.open.length || 1);
      assert.equal(result.status.startsWith('Ready'), match.length === q.needs.length);
      if (!chosen.includes('rights')) {
        assert.equal(result.actions[0], checks.rights.action);
        assert.match(result.status, /permission/);
      }
    }
  }
});
