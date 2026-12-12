// Keep the published V3 coordinator byte-exact. Specialize only the passive
// probe, its handshake, and log names. The launcher, debugger and acceptance
// gates are unchanged. The generated coordinator is an ignored local artifact.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { checkLispProbeScope } from './check-lisp-probe-scope.mjs';

export const coordinatorPath = 'research/artifacts/screen-store-slots-triplet-v1.ps1';
export const templatePath = 'research/tools/capture-screen-store-call-return-triplet-v3.ps1';
export const probePath = 'research/introspection/screen-store-slots-v1.cl';
const sha = data => createHash('sha256').update(data).digest('hex');

export function renderCoordinator() {
  const probe = readFileSync(probePath, 'utf8');
  checkLispProbeScope(probe, 6, [String.raw`\(emit-bytes \(object`, String.raw`\(emit-constant \(i`]);
  checkLispProbeScope(probe, 5, [String.raw`\(emit-bytes fn 64`, String.raw`\(emit-bytes scratch`,
    String.raw`\(dotimes \(i limit`, String.raw`\(emit-bytes fn \(\+`]);
  checkLispProbeScope(probe, 2, [String.raw`\(let \(\(released`]);
  let source = readFileSync(templatePath, 'utf8');
  assert.equal(sha(source), 'bde1ef23e926d960f1e2eb10cf2e251965e7110e8df3f934f8f0cf9f2e84beaa');
  const replace = (from, to, count = 1) => {
    assert.equal(source.split(from).length - 1, count, from);
    source = source.replaceAll(from, () => to);
  };
  replace('screen-store-call-return-metadata-v1', 'screen-store-slots-v1', 6);
  replace('screen-store-call-return-triplet-v3-logs', 'screen-store-slots-triplet-v1-logs');
  replace("'sstore-v3'", "'sstore-slots'");
  replace("Join-Path $PSScriptRoot 'verify-screen-store-bounded-route-v3.ps1'",
    "Join-Path $repoRoot 'research/tools/verify-screen-store-bounded-route-v3.ps1'");
  replace('    coordinator = $PSCommandPath', [
    '    coordinator = $PSCommandPath',
    "    coordinatorTemplate = Join-Path $repoRoot '" + templatePath + "'",
    "    coordinatorBuilder = Join-Path $repoRoot 'research/tools/prepare-screen-store-slots-triplet.mjs'",
  ].join('\r\n'));
  return Buffer.from(source);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bytes = renderCoordinator();
  if (existsSync(coordinatorPath)) assert(readFileSync(coordinatorPath).equals(bytes), 'Existing coordinator differs');
  else writeFileSync(coordinatorPath, bytes, { flag: 'wx' });
  console.log(coordinatorPath, sha(bytes));
}
