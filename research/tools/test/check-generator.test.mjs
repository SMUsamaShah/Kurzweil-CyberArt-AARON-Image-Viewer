import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkScreenSequence, compareSections } from '../check-generator.mjs';

test('AA section comparison ignores line numbers and catches a different command or missing row', () => {
  const a = { palette: [[0, 0, 0]], outline: [{ command: 'e', lineNumber: 2 }],
    paint: [{ command: 'nb', width: 3 }] };
  const b = { palette: [], outline: [{ command: 'e', lineNumber: 3 }],
    paint: [{ command: 'nb', width: 4 }] };
  const result = compareSections(a, b);
  assert.deepEqual(result.palette.firstDifference, { index: 0, original: [0, 0, 0], generated: null });
  assert.equal(result.outline.firstDifference, null);
  assert.equal(result.paint.firstDifference.generated.width, 4);
});

test('one stream carries across paths and stops at a bad entry preview without resynchronizing', () => {
  const { units } = JSON.parse(readFileSync(new URL(
    '../../introspection/evidence/screen-units-seed-1234-b.json', import.meta.url)));
  const check = rows => checkScreenSequence(1234, [27, 28, 29], rows);
  assert.deepEqual(check(units.slice(0, 4)), { matched: 4, bytes: 583, firstDivergence: null });
  const changed = { ...units[1], rngBefore: units[3].rngBefore, points: units[1].points };
  const stopped = check([units[0], changed, ...units.slice(2)]);
  assert.equal(stopped.matched, 1);
  assert.equal(stopped.firstDivergence.unit, 2);
  assert.throws(() => check([{ ...units[0], byteSha256: 'incorrect' }]), assert.AssertionError);
  assert.throws(() => check([{ ...units[0], rngAfter: units[1].rngAfter }]), assert.AssertionError);
});
