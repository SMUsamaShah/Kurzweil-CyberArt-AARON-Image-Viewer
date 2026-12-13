import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { verifyLocalAaronTriplet } from './verify-local-aaron-triplet.mjs';

const base = 'research/extracted/local-oracle/external-runs/';
const evidence = 'research/introspection/evidence/';
const previous = JSON.parse(readFileSync(evidence + 'screen-gap.json'));
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const read = path => readFileSync(path, 'utf8').trimEnd().split(/\r?\n/);
// Exact generated script from run-isolated.ps1, including the C# launcher.
const isolatedRunner = 'cce4fcdb0a85b75f808b3ce454379bd3c0ffb91dad313bf3a5266aeb73197965';
export function verifyScreen5678(ids, kind, report, options) {
  return verifyScreenSeed(5678, ids, kind, report, options);
}
export async function verifyScreenSeed(seed, ids, kind, report, { isolated = false } = {}) {
  const ref = previous.results.find(r => r.seed === seed);
  assert(ref);
  assert.equal(hash('research/oracle/run-local-scene-state-required-probe.ps1'), previous.runner);
  const roots = ids.map(id => base + id);
  const { runs, probeSourceHash, reportHash, sourceHashes, artifactHashes, requiredReport, endMarker } =
    await verifyLocalAaronTriplet(...roots);
  assert.equal(probeSourceHash, hash('research/introspection/' + kind + '.cl'));
  assert.equal(requiredReport, 'aaron-' + report + '.txt');
  assert.equal(endMarker, 'END ' + report);
  assert.deepEqual(sourceHashes, ref.sourceHashes);
  for (const [i, { summary: s }] of runs.entries()) {
    assert.equal(s.runId, ids[i]);
    assert.equal(s.mode, 'screen-unit-seed-' + seed);
    assert.equal(s.runnerSha256, isolated ? isolatedRunner : previous.runner);
    if (isolated) {
      assert.equal(s.isolatedDesktop, 'screen-saver');
      assert.match(read(roots[i] + '/desktop.txt')[0], /^Aaron-[0-9a-f]{32} [0-9]+ .* -- screen-saver$/);
    }
    for (const k of ['installerSha256','registryPatchSha256','licensePatchSha256','smallImage'])
      assert.equal(s[k], runs[0].summary[k]);
    for (const name of ['aaron-screen-units.txt','aaron-writer-full.txt']) {
      artifactHashes[name] = hash(roots[i] + '/capture/' + name);
      assert.equal(artifactHashes[name], ref.artifactHashes[name]);
    }
  }
  assert.deepEqual(artifactHashes, ref.artifactHashes);
  return { lines: read(roots[1] + '/capture/' + requiredReport), probeSourceHash, reportHash, endMarker };
}
