import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyLocalAaronTriplet } from './verify-local-aaron-triplet.mjs';

const base = 'research/extracted/local-oracle/external-runs/';
const evidence = 'research/introspection/evidence/';
const previous = JSON.parse(readFileSync(evidence + 'screen-gap.json'));
const ref = previous.results.find(r => r.seed === 5678);
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const read = path => readFileSync(path, 'utf8').trimEnd().split(/\r?\n/);
const baseline = base + ref.ids[1] + '/capture/aaron-screen-gap.txt';
assert.equal(hash(baseline), ref.reportHash);
const projection = lines => lines.filter(line => /^(IN|OUT) \d+ (RAN|BRUSH-STROKE|SCREEN-AND-STORE) /.test(line))
  .map(line => line.replace(/^([A-Z]+) \d+ /, '$1 '));
const reference = projection(read(baseline));
assert.equal(hash('research/oracle/run-local-scene-state-required-probe.ps1'), previous.runner);

async function trace(kind, ids) {
  const roots = ids.map(id => base + id);
  const { runs, probeSourceHash, reportHash, sourceHashes, artifactHashes, requiredReport, endMarker } =
    await verifyLocalAaronTriplet(...roots);
  assert.equal(probeSourceHash, hash('research/introspection/' + kind + '-path.cl'));
  assert.equal(requiredReport, 'aaron-band-path.txt');
  assert.equal(endMarker, 'END band-path');
  assert.deepEqual(sourceHashes, ref.sourceHashes);
  for (const [i, { summary: s }] of runs.entries()) {
    assert.equal(s.runId, ids[i]);
    assert.equal(s.mode, 'screen-unit-seed-5678');
    assert.equal(s.runnerSha256, previous.runner);
    for (const k of ['installerSha256','registryPatchSha256','licensePatchSha256','smallImage'])
      assert.equal(s[k], runs[0].summary[k]);
    for (const name of ['aaron-screen-units.txt','aaron-writer-full.txt']) {
      artifactHashes[name] = hash(roots[i] + '/capture/' + name);
      assert.equal(artifactHashes[name], ref.artifactHashes[name]);
    }
  }
  assert.deepEqual(artifactHashes, ref.artifactHashes);
  const lines = read(roots[1] + '/capture/' + requiredReport);
  assert.equal(lines.shift(), 'BEGIN band-path');
  const names = [];
  while (lines[0].startsWith('INSTALL ')) names.push(lines.shift().slice(8));
  assert.equal(new Set(names).size, names.length);
  assert.equal(lines.shift(), 'READY');
  assert.equal(lines.pop(), endMarker);
  assert.equal(lines.pop(), 'COMPLETE 8 ' + (lines.length - names.length) + ' 0');
  for (const name of names) assert.equal(lines.pop(), 'RESTORE ' + name);
  assert.deepEqual(projection(lines), reference);
  const stack = [], calls = [];
  for (const line of lines) {
    const [, phase, depth, name, rng, args] = line.match(/^(IN|OUT) (\d+) (\S+) (\d+ \d+ \d+) (\(.*\))$/);
    assert(names.includes(name));
    if (phase === 'OUT') {
      const call = stack.pop();
      assert.equal(call.name, name);
      assert.equal(stack.length, Number(depth));
      Object.assign(call, { result: args, exit: rng });
    } else {
      assert.equal(stack.length, Number(depth));
      const call = { name, args, entry: rng, children: [] };
      (stack.at(-1)?.children ?? calls).push(call);
      stack.push(call);
    }
  }
  assert.equal(stack.length, 0);
  assert.deepEqual(calls.map(c => c.name), ['DO-BAND']);
  const parts = calls[0].children;
  assert.deepEqual(parts.map(c => c.name), ['VERTICALISE','DO-PART','VERTICALISE','DO-PART']);
  return { binding: { ids, probeSourceHash, reportHash, events: lines.length }, parts };
}

const bandIds = ['before','observer','after'].map(role => 'band-50f02e93-5678-' + role);
const band = await trace('band', bandIds);
const partIds = [bandIds[2], 'part-50f02e93-5678-observer', 'part-50f02e93-5678-after'];
const part = await trace('part', partIds);

const groups = [];
for (const index of [1, 3]) {
  const p = part.parts[index], v = part.parts[index - 1];
  assert.equal(p.entry, v.exit);
  assert.equal(p.entry, band.parts[index].entry);
  assert.equal(p.exit, band.parts[index].exit);
  const [, length, direction] = v.result.match(/^\(\(:LEN (\d+)\) "(C?CW)"\)$/);
  assert.equal(p.args, v.result.slice(0, -1) + ' 1 0)');
  const children = [...p.children];
  const take = name => {
    const call = children.shift();
    assert.equal(call.name, name);
    return call;
  };
  take('SMALLER-SIZE');
  const opening = take('RAN');
  assert.equal(opening.args, '(3 8)');
  const followers = Number(opening.result.slice(1, -1));
  take('END-START');
  const paths = [];
  let points = Number(length), dir = direction;
  while (children.length) {
    const stroke = take('BRUSH-STROKE');
    assert.equal(stroke.args, '((:LEN ' + points + ') 0 1 0)');
    assert.deepEqual(stroke.children.map(c => c.name), ['SCREEN-AND-STORE']);
    if (!children.length) break;
    const reverse = take('REVERSE-DIR');
    assert.equal(reverse.args, '("' + dir + '")');
    dir = dir === 'CW' ? 'CCW' : 'CW';
    assert.equal(reverse.result, '("' + dir + '")');
    assert.equal(take('END-START').args, '((:LEN ' + points + '))');
    const path = take('BPATH');
    assert.equal(path.args, '(TRIPT "' + dir + '")');
    points = Number(path.result.match(/^\(\(:LEN (\d+)\)\)$/)[1]);
    assert.equal(path.children.length, points + 1);
    for (const draw of path.children) {
      assert.equal(draw.name, 'RAN');
      assert.equal(draw.args, '(0.075 0.25)');
    }
    paths.push({ dir, points, draws: path.children.length, paintedNext: !!children.length });
    if (!children.length) assert.equal(path.exit, p.exit);
  }
  groups.push({ edge: Number(length), direction, followers, paths });
}
assert.equal(groups[0].paths.length, groups[0].followers + 1);
assert.equal(groups[0].paths.at(-1).paintedNext, false);
assert.equal(part.parts[1].exit, part.parts[3].entry);
const output = evidence + 'band-path.json';
const data = JSON.stringify({ seed: ref.seed, reference: ref.reportHash,
  traces: [band.binding, part.binding], groups }, null, 2) + '\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(output, 'utf8'), data);
else writeFileSync(output, data, { flag: 'wx' });
console.log(groups[0].paths);
