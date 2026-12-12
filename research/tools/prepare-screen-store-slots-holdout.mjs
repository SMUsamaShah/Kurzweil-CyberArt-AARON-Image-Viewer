// Derive a second-seed coordinator from the reviewed 1234 version. These
// substitutions follow the required-probe runner's actual 5678 staging list.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { probePath, renderCoordinator } from './prepare-screen-store-slots-triplet.mjs';
import { checkLispProbeScope } from './check-lisp-probe-scope.mjs';

export const holdoutPath = 'research/artifacts/screen-store-slots-triplet-v2.ps1';
export const holdoutProbePath = 'research/artifacts/screen-store-slots-v2.cl';
const sha = data => createHash('sha256').update(data).digest('hex');
const buildPath = 'research/tools/prepare-screen-store-slots-holdout.mjs';

export function renderHoldout() {
  const original = readFileSync(probePath, 'utf8');
  assert.equal(sha(original), 'df0737815fbce7d5e498f7e5c9dde8882a3f0ea8531061b2fb6d6e341e624297');
  // The marker sequence in the 1234 measurement starts at offset 18.
  // Include enough padding to keep the entire last dword.
  const probe = original.replaceAll('screen-store-slots-v1', 'screen-store-slots-v2')
    .replace('emit-bytes scratch (+ 16', 'emit-bytes scratch (+ 24');
  checkLispProbeScope(probe, 5, [String.raw`\(emit-bytes scratch \(\+ 24`]);
  let source = renderCoordinator().toString('utf8');
  assert.equal(sha(source), '3a1326b23d6c2f7e1d8dfe5e93d0455684b033a0ce29dcebb67cb2526641d605');
  source = source.replaceAll('screen-store-slots-v1', 'screen-store-slots-v2')
    .replace('screen-store-slots-triplet-v1-logs', 'screen-store-slots-triplet-v2-logs')
    .replace('research\\introspection\\screen-store-slots-v2.cl', holdoutProbePath)
    .replaceAll('screen-unit-seed-1234', 'screen-unit-seed-5678')
    .replace("'sstore-slots'", "'sstore-slots5678'")
    .replace('    coordinator = $PSCommandPath', () => [
      '    coordinator = $PSCommandPath',
      "    holdoutBuilder = Join-Path $repoRoot '" + buildPath + "'",
      "    probeTemplate = Join-Path $repoRoot '" + probePath + "'",
    ].join('\r\n'));
  const staged = source.match(/\$stagedSourceFiles = \[ordered\]@\{[^}]+\}/)[0];
  const holdoutStaged = staged.split('\r\n')
    .filter(line => !/writer-(?:stream-)?seeded-1234|natural-screen-color-capture/.test(line))
    .map(line => line.replaceAll('writer-full-seeded-1234', 'writer-full-seeded-5678')
      .replaceAll('screen-unit-seeded-1234', 'screen-unit-seeded-5678')).join('\r\n');
  assert.equal(holdoutStaged.match(/ = Join-Path /g).length, 7);
  // The runner still stages scene-state-snapshot-seeded-1234.cl in all
  // nonbaseline modes. The 5678 screen companion does not load the colour probe.
  source = source.replace(staged, () => holdoutStaged)
    .replace("'capture\\aaron-screen-units.txt',\r\n        'capture\\aaron-screen-color-data.txt'",
      "'capture\\aaron-screen-units.txt'")
    .replace('screenUnitWriterAndColorHashes', 'screenUnitAndWriterHashes');
  assert(source.includes(holdoutProbePath) && !source.includes('capture\\aaron-screen-color-data.txt'));
  assert(source.includes('scene-state-snapshot-seeded-1234.cl'));
  return new Map([[holdoutProbePath, Buffer.from(probe)], [holdoutPath, Buffer.from(source)]]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [path, bytes] of renderHoldout()) {
    if (existsSync(path)) assert(readFileSync(path).equals(bytes), 'Existing file differs: ' + path);
    else writeFileSync(path, bytes, { flag: 'wx' });
    console.log(path, sha(bytes));
  }
}
