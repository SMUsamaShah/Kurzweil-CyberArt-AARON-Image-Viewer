import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Allegro501Random } from '../src/allegro-random.js';
import { AaronStrokeWriter } from '../src/aaron-stroke-writer.js';
import {
  deriveObservedScreenColors, emitAaronScreenPath, sampleObservedScreenColors, sampleScreenPreference,
} from '../src/aaron-screen-path.js';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => readFileSync(new URL('../../research/introspection/evidence/' + name, import.meta.url));
const fixture = JSON.parse(read('screen-color-pick-intervals-20261212.json'));
const groups = [
  [1234, 27, JSON.parse(read('screen-units-seed-1234-b.json'))],
  [1234, 33, JSON.parse(read('screen-and-store-second-call-sstore-v3-20261212.json')).screen],
  [5678, 33, JSON.parse(read('screen-units-seed-5678-a.json'))],
  [5678, 33, fixture.screen],
];

// Match just the three pre-call RANDOM(100) values. Leave post-call state
// and every writer byte independent of the search.
function locate(seed, before) {
  const stream = new Allegro501Random(seed);
  const samples = Array.from({ length: 4098 }, () => stream.nextInt(100));
  const hits = [];
  assert.equal(before.length, 3);
  for (let i = 0; i < 4096; i++) {
    if (before.every((value, j) => samples[i + j] === value)) hits.push(i);
  }
  assert.equal(hits.length, 1);
  const random = new Allegro501Random(seed);
  for (let i = 0; i < hits[0]; i++) random.nextUint32();
  return random;
}

function checkBytes(unit, events, expected) {
  assert.deepEqual(events, expected.colorEvents);
  const writer = new AaronStrokeWriter({ mode: 'small' });
  emitAaronScreenPath(writer, unit.points.map(({ x, y }) => [x, y]), { colorEvents: events });
  const bytes = Buffer.from(writer.output.replace(/\n/g, '\r\n'), 'latin1');
  assert.equal(bytes.length, expected.byteLength);
  assert.equal(sha(bytes), expected.byteSha256);
}

test('aligned screen schedule predicts 32 original intervals and following RNG previews', () => {
  let picks = 0, colors = 0, bytes = 0;
  for (const [seed, base, group] of groups) {
    let previous = -1;
    assert.equal(group.units.length, 8);
    for (const unit of group.units) {
      const random = locate(seed, unit.rngBefore);
      const result = sampleObservedScreenColors(random, unit.points.length, [base, base + 1, base + 2], previous);
      previous = result.previousIndex;
      assert.deepEqual(Array.from({ length: 3 }, () => random.nextInt(100)), unit.rngAfter);
      checkBytes(unit, result.colorEvents, unit);
      picks += result.picks.length;
      colors += result.colorEvents.length;
      bytes += unit.byteLength;
    }
  }
  assert.deepEqual([picks, colors, bytes], [74, 49, 4205]);
});

test('compare actual PICK positions, native returns and five caller substitutions', () => {
  let substitutions = 0, decisions = 0, colors = 0, bytes = 0;
  for (const row of fixture.units) {
    const raw = read(row.file);
    assert.equal(sha(raw), row.evidenceSha256);
    const { source, intervention, verifiedUnitByteReplay: expected, selectedUnit } = JSON.parse(raw);
    assert.equal(source.contextReportSha256, row.contextReportSha256);
    const [seed, base, group] = groups[source.mode.endsWith('5678') ? 3 : intervention ? 1 : 0];
    const unit = group.units[row.ordinal - 1];
    assert.equal(unit.points.length, row.points);
    const random = locate(seed, unit.rngBefore);
    const result = sampleObservedScreenColors(random, row.points, [base, base + 1, base + 2], row.initial);
    assert.deepEqual(result.picks, row.picks.map(({ beforePoint, native }) => ({ beforePoint, index: native })));
    const draws = selectedUnit.randomCalls.map(call => Number(call.values[0]));
    assert.deepEqual(result.setup.flatMap(s => [s.fraction, s.gate]),
      [Math.fround(draws[0]), draws[1], Math.fround(draws[2]), draws[3]]);
    assert.deepEqual(result.picks.map(p => p.index - base), draws.slice(4));
    if (intervention) {
      result.picks[intervention.pickOrdinal - 1].index = intervention.callerVisibleReturn;
      substitutions++;
    }
    const { colorEvents, previousIndex } = deriveObservedScreenColors(row.initial, result.picks);
    if (!intervention) assert.equal(previousIndex, row.final);
    checkBytes(unit, colorEvents, expected);
    decisions += result.picks.length;
    colors += colorEvents.length;
    bytes += expected.byteLength;
  }
  assert.deepEqual([fixture.units.length, substitutions, decisions, colors, bytes], [10, 5, 27, 17, 1509]);
});

test('PREFS matches all 101 gate values at four positions and the original following draw', () => {
  const { rows, positions } = JSON.parse(read('screen-prefs-20261212.json'));
  assert.deepEqual(positions, [4, 10, 28, 61]);
  assert.equal(rows.length, 101);
  for (const [ordinal, [seed, gate, following, ...results]] of rows.entries()) {
    assert.equal(gate, ordinal);
    for (const [i, position] of positions.entries()) {
      const random = new Allegro501Random(seed);
      assert.deepEqual(sampleScreenPreference(random, position), { gate, position: results[i] });
      assert.equal(random.integer(0, 1000000), following);
    }
  }
});

test('screen model rejects unmeasured ties, invalid candidates and unordered decisions', () => {
  const fixed = { ranFloat: () => 0.25, integer: () => 90 };
  assert.throws(() => sampleObservedScreenColors(fixed, 1, [27, 28, 29], -1), /singleton/);
  assert.throws(() => sampleObservedScreenColors(fixed, 10, [27, 28, 29], -1), /rounding/);
  assert.throws(() => sampleObservedScreenColors(fixed, 20, [1, 2, 3], -1), /palette/);
  assert.throws(() => deriveObservedScreenColors(1, [{ beforePoint: 1, index: 2 },
    { beforePoint: 0, index: 2 }]), /ordered/);
  assert.throws(() => deriveObservedScreenColors(-2, []), /initial/);
});
