// Offline progress check. Original outputs are comparison targets only for
// generateReferenceProfile. The two diagnostics below have additional inputs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { parseAaFile, serializeAaFile } from '../../engine/src/aa-format.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';
import { generateAaron } from '../../engine/src/generator.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { beginObservedBand, emitAaronScreenPath, sampleObservedScreenColors } from '../../engine/src/aaron-screen-path.js';
import { composeFullAa0 } from './compose-full-aa0.mjs';
import { deriveScreenUnitEvidence } from './derive-screen-unit-evidence.mjs';
import { parseWriterFullReport, replayFullWriter } from './replay-full-writer.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const evidence = name => JSON.parse(readFileSync(new URL('../introspection/evidence/' + name + '.json', import.meta.url)));
const preview = random => {
  const copy = random.clone();
  return Array.from({ length: 3 }, () => copy.nextInt(100));
};

function generateReferenceProfile(seed) {
  // Fix the observed format explicitly. Canvas selection is a separate question.
  const { document } = generateAaron({
    seed, smallImage: true, profile: 'portrait', paletteSize: 148, random: new Allegro501Random(seed),
  });
  return Buffer.from(serializeAaFile(document, { originalPrelude: true }));
}

function capture(source) {
  const prefix = source.runId.endsWith('-observer') ? 'external-runs/' : '';
  const root = new URL('../extracted/local-oracle/' + prefix + source.runId + '/', import.meta.url);
  const summary = JSON.parse(readFileSync(new URL('summary.json', root), 'utf8').replace(/^\uFEFF/, ''));
  assert.equal(summary.runId, source.runId);
  assert.equal(summary.mode, source.mode ?? source.runnerMode);
  assert.equal(summary.complete, true);
  assert.equal(summary.aa0Sha256, source.aa0Sha256);
  function checked(file, digest) {
    const bytes = readFileSync(new URL('capture/' + file, root));
    assert.equal(hash(bytes), digest, source.runId + '/' + file);
    return bytes;
  }
  return {
    summary, aa0: checked('aa0', source.aa0Sha256), image: checked('image', source.imageSha256),
    tape: checked('aaron-writer-full.txt', source.writerTapeSha256 ?? source.fullTapeSha256),
    report: source.reportSha256 && checked('aaron-screen-units.txt', source.reportSha256),
  };
}

// Ignore source line numbers, retaining coordinates, command families and order.
export function compareSections(original, generated) {
  const sections = {};
  const value = row => {
    if (row === undefined || Array.isArray(row)) return row ?? null;
    const { lineNumber, ...command } = row;
    return command;
  };
  for (const section of ['palette', 'outline', 'paint']) {
    const a = original[section], b = generated[section];
    let i = 0;
    while (i < Math.min(a.length, b.length) && isDeepStrictEqual(value(a[i]), value(b[i]))) i++;
    sections[section] = { originalCount: a.length, generatedCount: b.length,
      firstDifference: i === Math.max(a.length, b.length) ? null
        : { index: i, original: value(a[i]), generated: value(b[i]) } };
  }
  return sections;
}

// One initial alignment, one writer, no resynchronization. The gap estimate
// is deliberately a hypothesis. Stop at the first failed prediction.
export function checkScreenSequence(seed, candidates, units, terminalPaths = []) {
  const search = new Allegro501Random(seed);
  const words = Array.from({ length: 4098 }, () => search.nextInt(100));
  const locations = triple => {
    assert.equal(triple.length, 3);
    const hits = [];
    for (let i = 0; i < 4096; i++) {
      if (triple.every((n, j) => words[i + j] === n)) hits.push(i);
    }
    return hits;
  };
  const starts = locations(units[0].rngBefore);
  assert.equal(starts.length, 1, 'ambiguous or missing first alignment');
  const random = new Allegro501Random(seed);
  assert(starts[0] > 0);
  for (let i = 1; i < starts[0]; i++) random.nextUint32();
  let band = beginObservedBand(random), part = 0;
  const writer = new AaronStrokeWriter({ mode: 'small' });
  let previous = -1, matched = 0, bytes = 0, firstDivergence = null;
  for (const unit of units) {
    assert.equal(unit.id, matched + 1);
    assert.equal(unit.start, units[0].start + bytes);
    let gap = 0;
    if (matched && band.complete) {
      if (units[matched - 1].points.length) {
        if (terminalPaths[part] === undefined) {
          firstDivergence = { unit: unit.id, unresolved: 'terminal BPATH geometry' };
          break;
        }
        gap = band.finishUnpainted(terminalPaths[part]).length;
      }
      band = beginObservedBand(random);
      part++;
      gap++;
    } else if (matched) {
      gap = band.advance(unit.points.length).length;
    }
    if (!isDeepStrictEqual(preview(random), unit.rngBefore)) {
      // Diagnostic search only. Never feed a later preview into the generator.
      const next = locations(unit.rngBefore);
      const exits = locations(units[matched - 1].rngAfter);
      const possibleGaps = next.flatMap(n => exits.filter(e => e <= n).map(e => n - e));
      firstDivergence = { unit: unit.id, predictedGap: gap, possibleGaps };
      break;
    }
    const result = sampleObservedScreenColors(random, unit.points.length, candidates, previous);
    const start = writer.output.length;
    emitAaronScreenPath(writer, unit.points.map(p => [p.x, p.y]), { colorEvents: result.colorEvents });
    const slice = Buffer.from(writer.output.slice(start).replaceAll('\n', '\r\n'), 'ascii');
    assert.equal(hash(slice), unit.byteSha256);
    assert.equal(slice.length, unit.end - unit.start);
    assert.deepEqual(preview(random), unit.rngAfter);
    assert.deepEqual(result.colorEvents, unit.colorEvents);
    previous = result.previousIndex;
    matched++;
    bytes += slice.length;
  }
  return { matched, bytes, firstDivergence };
}

export function checkGenerator({ local = false } = {}) {
  const paintings = [], sequences = [];
  for (const seed of [1234, 5678]) {
    const generated = generateReferenceProfile(seed);
    const ref = evidence('writer-full-local-windows10-seed' + seed + '-20260927');
    assert(ref.complete && !ref.overflow);
    const result = { seed, seedOnlyExact: hash(generated) === ref.aa0Sha256 };
    if (local) {
      const { aa0, image, tape } = capture(ref);
      const original = parseAaFile(aa0.toString());
      const actual = parseAaFile(generated.toString());
      assert.deepEqual([original.width, original.height, original.palette.length], [320, 480, 148]);
      assert.deepEqual([actual.width, actual.height, actual.palette.length], [320, 480, 148]);
      result.sections = compareSections(original, actual);
      const replay = replayFullWriter(parseWriterFullReport(tape.toString()), image, aa0);
      assert.equal(replay.writerCalls, ref.writerCalls);
      const composed = composeFullAa0(aa0, replay.commandBytes);
      assert.equal(composed.aa0Sha256, ref.aa0Sha256);
      result.replay = { suppliedWriterCalls: replay.writerCalls, exactBytes: composed.aa0Bytes };
    }
    paintings.push(result);
  }
  for (const [seed, base, name] of [
    [1234, 27, 'screen-units-seed-1234-b'],
    [5678, 33, 'screen-units-seed-5678-a'],
    [1234, 33, 'screen-and-store-second-call-sstore-v3-20261212'],
    [5678, 33, 'screen-color-pick-intervals-20261212'],
  ]) {
    const fixture = evidence(name);
    const { source, units } = fixture.screen ?? fixture;
    assert.equal(source.mode, 'screen-unit-seed-' + seed);
    assert.equal(units.length, 8);
    if (local) {
      const { summary, report, tape, image } = capture(source);
      assert.deepEqual(deriveScreenUnitEvidence(report, tape, image, summary).units, units);
    }
    sequences.push({ run: source.runId, ...checkScreenSequence(seed, [base, base + 1, base + 2], units) });
  }
  // Separate diagnostic. This path never appears in the writer tape.
  const { groups, seed } = evidence('band-path');
  const { units } = evidence('screen-color-pick-intervals-20261212').screen;
  const terminal = groups[0].paths.at(-1);
  assert.equal(terminal.paintedNext, false);
  const suppliedTerminal = { seed, unpaintedPoints: terminal.points,
    ...checkScreenSequence(seed, [33, 34, 35], units, [terminal.points]) };
  return { paintings, sequences, suppliedTerminal };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  assert(args.every(a => ['--local', '--require-match'].includes(a)), 'Expected --local or --require-match');
  const result = checkGenerator({ local: args.includes('--local') });
  console.log(JSON.stringify(result, null, 2));
  if (args.includes('--require-match') && result.paintings.some(p => !p.seedOnlyExact)) process.exitCode = 1;
}
