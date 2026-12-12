import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Allegro501Random } from '../../../engine/src/allegro-random.js';
import { beginObservedBand } from '../../../engine/src/aaron-screen-path.js';
import { checkGenerator, checkScreenSequence, compareSections } from '../check-generator.mjs';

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

test('band opening predicts the next group and refuses unresolved nonempty transitions', () => {
  const { results } = JSON.parse(readFileSync(new URL(
    '../../introspection/evidence/screen-gap.json', import.meta.url)));
  for (const { seed, intervals, offset } of results) {
    const random = new Allegro501Random(seed);
    for (let i = 0; i < offset; i++) random.nextUint32();
    const band = beginObservedBand(random);
    assert.equal(band.followers, intervals[0].opening);
    assert.equal(intervals.findIndex((row, i) => i && row.opening !== null), band.followers + 1);
    for (const { points, floats } of intervals.slice(1, band.followers + 1))
      assert.equal(band.advance(points).length, floats);
    assert(band.complete);
    assert.throws(() => band.advance(0), RangeError);
  }
  const { sequences } = checkGenerator();
  assert.deepEqual(sequences.map(s => s.matched), [4, 5, 8, 5]);
  assert.equal(sequences[2].bytes, 147);
  assert.equal(sequences[2].firstDivergence, null);
  assert.equal(sequences[3].firstDivergence.unit, 6);
});

test('the unpainted BPATH advances the same stream without emitting a ninth stroke', () => {
  const { suppliedTerminal, sequences } = checkGenerator();
  const { screen: { units } } = JSON.parse(readFileSync(new URL(
    '../../introspection/evidence/screen-color-pick-intervals-20261212.json', import.meta.url)));
  assert.equal(sequences[3].matched, 5);
  assert.equal(suppliedTerminal.matched, 8);
  assert.equal(suppliedTerminal.firstDivergence, null);
  assert.equal(suppliedTerminal.bytes, units.at(-1).end - units[0].start);
  const wrong = checkScreenSequence(5678, [33, 34, 35], units, [suppliedTerminal.unpaintedPoints - 1]);
  assert.equal(wrong.firstDivergence.unit, 6);
  const band = beginObservedBand(new Allegro501Random(5678));
  assert.throws(() => band.finishUnpainted(65), RangeError);
  while (!band.complete) band.advance(0);
  assert.equal(band.finishUnpainted(65).length, 66);
  assert.throws(() => band.finishUnpainted(65), RangeError);
});
