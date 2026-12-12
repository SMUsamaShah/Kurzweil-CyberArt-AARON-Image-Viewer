import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyLocalAaronTriplet } from './verify-local-aaron-triplet.mjs';
import { deriveScreenUnitEvidence } from './derive-screen-unit-evidence.mjs';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

import { sampleObservedScreenColors } from '../../engine/src/aaron-screen-path.js';

const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const probe = hash('research/introspection/screen-gap.cl');
const runner = hash('research/oracle/run-local-scene-state-required-probe.ps1');
const results = [];
for (const seed of [1234, 5678]) {
  const ids = ['before', 'observer', 'after'].map(role =>
    'screen-gap-f660dd29' + (seed === 1234 && role === 'observer' ? 'c' : '') + '-' + seed + '-' + role);
  const roots = ids.map(id => 'research/extracted/local-oracle/external-runs/' + id);
  const { runs, probeSourceHash, reportHash, artifactHashes, sourceHashes, requiredReport, endMarker } =
    await verifyLocalAaronTriplet(...roots);
  assert.equal(probeSourceHash, probe);
  assert.equal(requiredReport, 'aaron-screen-gap.txt');
  assert.equal(endMarker, 'END screen-gap');
  for (const [i, { summary: s }] of runs.entries()) {
    assert.equal(s.runId, ids[i]);
    assert.equal(s.mode, 'screen-unit-seed-' + seed);
    assert.equal(s.runnerSha256, runner);
    for (const key of ['installerSha256', 'registryPatchSha256', 'licensePatchSha256', 'smallImage'])
      assert.equal(s[key], runs[0].summary[key]);
  }
  const read = name => readFileSync(roots[1] + '/capture/' + name);
  for (const name of ['aaron-screen-units.txt', 'aaron-writer-full.txt']) {
    const hashes = roots.map(root => hash(root + '/capture/' + name));
    assert.equal(new Set(hashes).size, 1, name);
    artifactHashes[name] = hashes[0];
  }
  const { units } = deriveScreenUnitEvidence(read('aaron-screen-units.txt'), read('aaron-writer-full.txt'),
    read('image'), runs[1].summary);
  const fixture = seed === 1234 ? 'screen-and-store-second-call-sstore-v3' : 'screen-color-pick-intervals';
  assert.deepEqual(units, JSON.parse(readFileSync('research/introspection/evidence/' + fixture + '-20261212.json')).screen.units);

  const lines = read(requiredReport).toString().trimEnd().split(/\r?\n/);
  const names = ['RAN','EDGE-PIECES','DO-BAND','BACK-FILL','FREE-PATH','BRUSH-STROKE','SCREEN-AND-STORE','PAINT-FILL'];
  assert.equal(lines.shift(), 'BEGIN screen-gap');
  for (const name of names) assert.equal(lines.shift(), 'INSTALL ' + name);
  assert.equal(lines.shift(), 'READY');
  assert.equal(lines.pop(), endMarker);
  assert.equal(lines.pop(), 'COMPLETE 8 ' + (lines.length - names.length) + ' 0');
  for (const name of names) assert.equal(lines.pop(), 'RESTORE ' + name);
  const stack = [], intervals = [];
  const random = new Allegro501Random(seed);
  const preview = () => {
    const r = random.clone();
    return [r.nextInt(100), r.nextInt(100), r.nextInt(100)];
  };
  let expected, offset = 0, floats = 0, opening = null, closed = false;
  for (const line of lines) {
    const [, phase, d, name, triple, args] = line.match(/^(IN|OUT) (\d) ([A-Z-]+) (\d+ \d+ \d+) (\(.*\))$/);
    const depth = Number(d), entry = phase === 'IN', rng = triple.split(' ').map(Number);
    if (!entry) assert.equal(stack.pop(), name);
    assert.equal(stack.length, depth);
    assert([['PAINT-FILL'], ['EDGE-PIECES','DO-BAND'], ['RAN','BRUSH-STROKE'], ['SCREEN-AND-STORE'], ['RAN']][depth].includes(name));
    if (depth === 2) assert.equal(stack[1], 'DO-BAND');
    if (entry) stack.push(name);
    if (closed) {
      assert(!entry && depth <= 2);
      continue;
    }
    if (depth === 0) {
      assert(entry);
      while (offset < 4096 && preview().join(' ') !== triple) { random.nextUint32(); offset++; }
      assert(offset < 4096);
    }
    if (name === 'RAN' && depth === 2 && !entry) {
      const value = Number(args.slice(1, -1));
      assert.equal(Math.fround(value), expected);
    }
    assert.deepEqual(preview(), rng);
    if (name === 'RAN' && depth === 2 && entry) {
      if (args === '(3 8)') {
        assert.equal(opening, null);
        expected = opening = random.integer(3, 8);
      } else {
        assert.equal(args, '(0.075 0.25)');
        assert.equal(opening, null);
        expected = random.ranFloat(.075, .25, { aPrecision: 'single', bPrecision: 'single' });
        floats++;
      }
    }
    if (name === 'RAN' && depth === 4 && entry) random.nextUint32();
    if (name === 'SCREEN-AND-STORE') {
      const unit = units[intervals.length];
      assert.deepEqual(rng, entry ? unit.rngBefore : unit.rngAfter);
      if (entry) {
        assert.equal(args, '((:LEN ' + unit.points.length + ') 1 0)');
        if (intervals.length === 7) { // The probe records only entry and exit here.
          sampleObservedScreenColors(random, unit.points.length, [33, 34, 35], -1);
        }
      } else {
        intervals.push({ points: unit.points.length, floats, opening });
        floats = 0;
        opening = null;
        closed = intervals.length === 8;
      }
    }
  }
  assert(closed && !stack.length);
  results.push({ seed, ids, reportHash, artifactHashes, sourceHashes, offset, intervals });
}
const path = 'research/introspection/evidence/screen-gap.json';
const data = JSON.stringify({ probe, runner, results }, null, 2) + '\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(path, 'utf8'), data);
else writeFileSync(path, data, { flag: 'wx' });
console.log(results.map(r => r.intervals));
