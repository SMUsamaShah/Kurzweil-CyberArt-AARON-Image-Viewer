import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyLocalAaronTriplet } from './verify-local-aaron-triplet.mjs';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const id = 'prefs-20261212-8d57e322';
const output = 'research/introspection/evidence/screen-prefs-20261212.json';
const roles = ['before', 'observer', 'after'];
const roots = roles.map(role => 'research/extracted/local-oracle/external-runs/' + id + '-' + role);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const fileHash = path => hash(readFileSync(path));
const { runs, probeSourceHash, reportHash, requiredReport, endMarker, artifactHashes, sourceHashes } =
  await verifyLocalAaronTriplet(...roots);
assert.equal(requiredReport, 'aaron-screen-prefs-v1.txt');
assert.equal(endMarker, 'END screen-prefs-v1');
assert.equal(fileHash('research/introspection/screen-prefs-v1.cl'), probeSourceHash);
const runner = fileHash('research/oracle/run-local-scene-state-required-probe.ps1');
const summaries = runs.map(({ summary: s }, i) => {
  assert.equal(s.runId, id + '-' + roles[i]);
  assert.equal(s.mode, 'writer-stream-seed-1234');
  assert.equal(s.runnerSha256, runner);
  assert(s.complete && s.probeCompletionSatisfied);
  assert(Date.parse(s.finishedAt) > Date.parse(s.startedAt));
  if (i) assert(Date.parse(s.startedAt) > Date.parse(runs[i - 1].summary.finishedAt));
  for (const key of ['installerSha256', 'registryPatchSha256', 'licensePatchSha256']) {
    assert.equal(s[key], runs[0].summary[key]);
  }
  return { ...s, summarySha256: fileHash(roots[i] + '/summary.json') };
});
const report = readFileSync(roots[1] + '/capture/' + requiredReport);
assert.equal(hash(report), reportHash);
assert.equal(summaries[1].requiredProbeOutputSha256, reportHash);
const lines = report.toString().trimEnd().split(/\r?\n/);
assert.equal(lines.shift(), 'BEGIN screen-prefs-v1');
assert.deepEqual(lines.splice(-2), ['RESTORED 3', endMarker]);
const positions = [4, 10, 28, 61];
const rows = [];
for (let gate = 0; gate <= 100; gate++) {
  const results = [];
  const seed = Number(lines[0].split(' ')[1]);
  const random = new Allegro501Random(seed);
  assert.equal(random.integer(0, 100), gate);
  const following = random.integer(0, 1000000);
  for (const position of positions) {
    const line = lines.shift();
    const result = gate <= 90 ? position : -1;
    assert.equal(line, ['CASE', seed, gate, position, '(' + result + ')', following, following].join(' '));
    results.push(result);
  }
  rows.push([seed, gate, following, ...results]);
}
assert.deepEqual(lines, []);
const data = Buffer.from(JSON.stringify({
  schemaVersion: 1, id, summaries, probeSourceHash, reportHash, artifactHashes, sourceHashes,
  scope: 'PREFS(90, position, 10, -1) at four positions, one seed per gate. Following RAN(0,1000000) matched a reset and one RAN(0,100) in each case.',
  positions, columns: ['seed', 'gate', 'following', ...positions.map(n => 'resultAt' + n)], rows,
}, null, 2) + '\n');
assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--verify'));
if (process.argv[2] === '--verify') assert(readFileSync(output).equals(data));
else writeFileSync(output, data, { flag: 'wx' });
console.log(id, hash(data), rows.length * positions.length);
