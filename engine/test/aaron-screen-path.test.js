import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { AaronStrokeWriter } from '../src/aaron-stroke-writer.js';
import { emitAaronScreenPath } from '../src/aaron-screen-path.js';

for (const [scene, filename, aa0Sha256] of [
  ['1234 at 320×480', 'screen-units-seed-1234-b.json',
    '0f1b148f9b39c1dc5981e10742252b89119dc022aa7ebec5f9e275d659b79dc1'],
  ['5678 at 320×480', 'screen-units-seed-5678-a.json',
    '0ab08c23b241edd0f877c836e4f42fb0497108b8def8c32541ce165157563086'],
  ['1234 at 768×1080', 'screen-and-store-second-call-sstore-v3-20261212.json',
    '405745c3bb2f31ec5423a1e42f23fa569c0e691418fcb9864869fb564364267a'],
]) {
  test(`eight natural seed-${scene} screen paths reproduce original writer byte ranges`, () => {
    const record = JSON.parse(readFileSync(new URL(
      `../../research/introspection/evidence/${filename}`, import.meta.url,
    ), 'utf8'));
    const evidence = record.screen ?? record;
    assert.equal(evidence.units.length, 8);
    assert.equal(evidence.source.aa0Sha256, aa0Sha256);
    if (record.screen) {
      assert.deepEqual(evidence.units.filter(unit => !unit.points.length).map(unit => unit.id),
        [3, 4, 6, 7, 8]);
      assert.equal(evidence.units.reduce((sum, unit) => sum + unit.byteLength, 0), 147);
    }
    for (const unit of evidence.units) {
      const writer = new AaronStrokeWriter({ mode: 'small' });
      emitAaronScreenPath(writer, unit.points.map(point => [point.x, point.y]), {
        redraw: true,
        colorEvents: unit.colorEvents,
      });
      const bytes = Buffer.from(writer.output.replace(/\n/g, '\r\n'), 'latin1');
      assert.equal(bytes.length, unit.byteLength, `unit ${unit.id} byte length`);
      assert.equal(bytes.length, unit.end - unit.start);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), unit.byteSha256,
        `unit ${unit.id} original byte slice`);
      assert.equal(unit.writerCallCount, unit.points.length + unit.colorEvents.length);
    }
  });
}

test('screen path validates point and colour-event contracts', () => {
  const writer = new AaronStrokeWriter();
  assert.throws(() => emitAaronScreenPath(writer, [[0.5, 1]]), /integer \[x,y\]/);
  assert.throws(() => emitAaronScreenPath(writer, [[1, 2]], {
    colorEvents: [{ beforePoint: 2, index: 1 }],
  }), /colorEvents/);
  assert.throws(() => emitAaronScreenPath(writer, [[1, 2]], {
    colorEvents: [{ beforePoint: 1, index: 1 }, { beforePoint: 0, index: 2 }],
  }), /ordered/);
});

test('an empty screen path with no colour events makes no writer calls', () => {
  const calls = [];
  const writer = {
    moveTo(...args) { calls.push(['moveTo', ...args]); },
    drawTo(...args) { calls.push(['drawTo', ...args]); },
    color(...args) { calls.push(['color', ...args]); },
  };

  assert.equal(emitAaronScreenPath(writer, []), writer);
  assert.deepEqual(calls, []);
});

test('an empty screen path preserves an already-used writer', () => {
  const writer = new AaronStrokeWriter({ mode: 'small' });
  writer.moveTo([10, 20], { redraw: true });
  writer.drawTo([11, 20], { redraw: true });
  const output = writer.output;
  const previous = [...writer.previous];
  const mode = writer.mode;

  assert.equal(emitAaronScreenPath(writer, [], { redraw: false }), writer);
  assert.equal(writer.output, output);
  assert.deepEqual(writer.previous, previous);
  assert.equal(writer.mode, mode);
});

test('an empty screen path still validates its writer and options', () => {
  const writer = new AaronStrokeWriter();
  assert.throws(() => emitAaronScreenPath({}, []), /AaronStrokeWriter-compatible/);
  assert.throws(() => emitAaronScreenPath(writer, [], { redraw: 'yes' }), /redraw/);
  assert.throws(() => emitAaronScreenPath(writer, [], { colorEvents: null }), /colorEvents/);
  assert.throws(() => emitAaronScreenPath(writer, [], {
    colorEvents: [{ beforePoint: 0, index: 1 }],
  }), /empty screen path cannot contain color events/);
});
