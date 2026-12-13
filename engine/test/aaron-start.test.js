import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { scanForStart, searchStrokeEnd } from '../src/aaron-start.js';

test('recorded directional competitions and misses across six widths', () => {
  const { samples } = JSON.parse(readFileSync(new URL(
    '../../research/introspection/evidence/scan-start.json', import.meta.url)));
  assert.equal(samples.length, 75);
  for (const [width,center,distances,expected] of samples) {
    const read = (x,y) => {
      if (!x && !y) return center;
      const i = x < 0 ? 0 : y < 0 ? 1 : x > 0 ? 2 : 3;
      return Number(distances[i] === Math.abs(x)+Math.abs(y));
    };
    assert.deepEqual(scanForStart(read,[0,0],width),expected);
  }
});

test('earlier ray can win against a nearer hit, with an inclusive width-five limit', () => {
  const read = (x,y) => Number((x === -2 && !y) || (!x && y === -3));
  assert.deepEqual(scanForStart(read,[0,0],5),[0,-3,2]);
  assert.equal(scanForStart((x,y) => Number(y === -4),[0,0],5),null);
  assert.throws(() => scanForStart(read,[0,0],4), /width/);
});

test('END-START tries every third point with a successor and stops on success', () => {
  const path = Array.from({ length: 11 }, (_,i) => [i,0]);
  const seen = [];
  const hit = searchStrokeEnd(path, ([x]) => {
    seen.push(x);
    return x === 6 ? [6,2,6] : null;
  });
  assert.deepEqual(hit,[6,2,6]);
  assert.deepEqual(seen,[0,3,6]);
  for (const n of [0,1,2,3,4,5,6,7,8]) {
    const attempts = [];
    assert.equal(searchStrokeEnd(path.slice(0,n), ([x]) => { attempts.push(x); return null; }),null);
    assert.deepEqual(attempts,[0,3,6].filter(x => x+1<n));
  }
});
