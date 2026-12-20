import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sampleObservedFigure } from '../src/aaron-figure.js';
import { aaronHandPoints, aaronLeftHandPoints } from '../src/aaron-hand-points.js';
import { LEFT_HAND_POINTS } from '../src/aaron-left-hand.js';
import { beginObservedPlan } from '../src/aaron-plan.js';

const coordinates = point => [point.x, point.y, point.z];
const fixture = JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/hand-points.json', import.meta.url,
), 'utf8'));

for (const run of fixture) {
  test('BUILD-HAND reproduces the measured left hand from seed ' + run.seed, () => {
    const { random } = beginObservedPlan(run.seed);
    const { arms } = sampleObservedFigure(random);
    const arm = arms.find(value => value.side === 'LSIDE');
    assert.ok(arm);
    const points = aaronLeftHandPoints(arm.joints);
    assert.equal(Object.keys(points).length, 77);
    assert.equal(run.changed.length, 77);
    for (const [name, initial, built] of run.changed) {
      assert.deepEqual(LEFT_HAND_POINTS[name].map(Math.fround), coordinates(initial), name + ' input');
      assert.deepEqual(points[name], coordinates(built), name + ' output');
    }
  });
}

test('zero joint angles leave each finger in its original frame', () => {
  const joints = Object.fromEntries(
    ['T', 'F', 'I', 'M', 'P'].flatMap(digit =>
      ['J1X', 'J1Y', 'J1Z', 'J2X', 'J3X'].map(joint => [digit + joint, 0])),
  );
  const points = aaronHandPoints(LEFT_HAND_POINTS, joints, 'LSIDE', { palmAngle: 0 });
  assert.deepEqual(points['LFJ1-A'], [Math.fround(0.75), -3, Math.fround(-0.3)]);
  assert.deepEqual(points['LFJ2-A'], [Math.fround(0.75), Math.fround(-4.8), Math.fround(-0.3)]);
  assert.deepEqual(points['LWRIST-P'], [0, 0, 0]);
  assert.deepEqual(LEFT_HAND_POINTS['LFJ2-A'], [0, -1.8, 0]);
});

test('rejects unsupported sides and incomplete joint values', () => {
  assert.throws(() => aaronHandPoints(LEFT_HAND_POINTS, {}, 'RSIDE', { palmAngle: 1.6 }), RangeError);
  assert.throws(() => aaronLeftHandPoints({}), /TJ1Z/);
});
