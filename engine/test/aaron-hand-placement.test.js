import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {beginObservedPlan} from '../src/aaron-plan.js';
import {sampleObservedFigure} from '../src/aaron-figure.js';
import {aaronLeftHandPoints} from '../src/aaron-hand-points.js';
import {placeHandPoint, placeLeftHand} from '../src/aaron-hand-placement.js';

const runs = JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/hand-points.json', import.meta.url,
), 'utf8'));

for (const run of runs) test('places the measured left hand exactly, seed ' + run.seed, () => {
  const {random} = beginObservedPlan(run.seed);
  const arm = sampleObservedFigure(random).arms[0];
  const local = aaronLeftHandPoints(arm.joints);
  const placed = placeLeftHand(local, arm, run.touch);
  assert.equal(Object.keys(placed).length, run.changed.length);
  for (const [name, , , expected] of run.changed) {
    assert.deepEqual(placed[name], [expected.x, expected.y, expected.z], name);
  }
});

test('placement subtracts the anchor and validates its inputs', () => {
  const touch = {x: 4, y: 5.123456789, z: 6};
  assert.deepEqual(placeHandPoint([2, 3, 4], [1, 1, 1], touch, [0, 0]), [
    5, 7.123456789, 9,
  ]);
  assert.deepEqual(placeHandPoint([1, 2, 3], [1, 2, 3], touch, [1, 2, 3]), [
    4, touch.y, 6,
  ]);
  assert.throws(() => placeHandPoint([1, 2], [0, 0, 0], touch, [0, 0]), TypeError);
  assert.throws(() => placeHandPoint([0, 0, 0], [0, 0, 0], touch, [0, NaN]), TypeError);
  assert.throws(() => placeLeftHand({}, {side: 'RSIDE', pose: 'MID-CLASP'}, touch), RangeError);
  assert.throws(() => placeLeftHand({}, {side: 'LSIDE', pose: 'OTHER'}, touch), RangeError);
});
