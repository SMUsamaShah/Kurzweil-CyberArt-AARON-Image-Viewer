// The older wrapper and toolchains are hash-bound by historical evidence.
// Generate a sibling under research/artifacts (also two levels below root).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = 'research/artifacts/rea-tools';
const installRoot = resolve(root, 'rea-7.1.0-20261212-a');
const cliRoot = installRoot + '/node_modules/rea-agents';
const ghidra = resolve(root, 'ghidra_12.2_PUBLIC');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const text = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const manifest = JSON.parse(text(cliRoot + '/package.json'));
const npmPackageIntegrity = 'sha512-hUVnKHWF5V2E6S8qFzNsCb80Zy4agVynuv1+4ZzHV0Wt8vVZx2M3OESjrOKORLi5fPYysCnWhAoz4mh+obBkFg==';
assert.equal(manifest.name, 'rea-agents');
assert.equal(manifest.version, '7.1.0');
assert(text(installRoot + '/pnpm-lock.yaml').includes(npmPackageIntegrity));
const native = cliRoot + '/native/windows/build/';
const addon = JSON.parse(text(native + 'manifest.json'));
assert.equal(addon.packageVersion, manifest.version);
assert.equal(addon.artifact, 'rea-windows-x64.node');
assert.equal(addon.artifactSha256, 'd1c385aa100e18d7154fb408a59b8ed3fad12b66a365ed4c0e01948f11421506');
assert.equal(sha(readFileSync(native + addon.artifact)), addon.artifactSha256);
const properties = text(ghidra + '/Ghidra/application.properties');
const ghidraVersion = /^application\.version=([\d.]+)$/m.exec(properties)?.[1];
assert.equal(ghidraVersion, '12.2');
const prior = JSON.parse(text(root + '/toolchain-6.8.0-20261027.json'));
const javaHome = resolve(root, 'jdk-25.0.5.1+2');
assert.match(text(javaHome + '/release'), /^JAVA_VERSION="25\.0\.5\.1"$/m);
const toolchain = {
  node: prior.node, reaVersion: manifest.version, reaCli: resolve(cliRoot, 'scripts/rea.mjs'),
  ghidra, ghidraVersion, javaHome, installRoot, npmPackageIntegrity,
  nativeArtifactSha256: addon.artifactSha256, installScripts: 'disabled',
};
for (const path of [toolchain.node, toolchain.reaCli, ghidra + '/support/analyzeHeadless.bat',
  toolchain.javaHome + '/bin/java.exe']) assert(existsSync(path), path);

const template = text('research/tools/invoke-rea-ghidra-query.ps1');
assert.equal(sha(template), '3d523bf2d2140ebe77fb3e12e99d57e409fee02b9bb0346c808102527ba85a8b');
const config = 'toolchain-7.1.0-ghidra-12.2-jdk25.json';
const wrapper = template.replace('toolchain-current.json', config)
  .replace('    $process = Start-Process', match =>
    "    if ($Operation -eq 'function') { $arguments += @('--detail', 'complete') }\n" + match)
  .replace('$report.subject.digest.sha256', '$report.subject.identity.sha256')
  .replace("ghidraVersion = '12.1.4'", 'ghidraVersion = $toolchain.ghidraVersion')
  .replace('$javaHome = [IO.Path]::GetFullPath($toolchain.javaHome)', match => match + '\n' + [
    "$properties = Get-Content -LiteralPath (Join-Path $ghidra 'Ghidra\\application.properties')",
    "if ($properties -cnotcontains ('application.version=' + $toolchain.ghidraVersion)) {",
    "    throw 'Ghidra version differs from the prepared toolchain'",
    '}',
  ].join('\n'));
assert(wrapper.includes('ghidraVersion = $toolchain.ghidraVersion'));
assert(wrapper.includes('Ghidra version differs'));
assert(wrapper.includes("'--detail', 'complete'"));
assert(wrapper.includes('$report.subject.identity.sha256 -ne $inputHash'));
for (const [path, source] of [
  [root + '/' + config, JSON.stringify(toolchain, null, 2) + '\n'],
  ['research/artifacts/invoke-rea-71-complete.ps1', wrapper],
]) {
  if (existsSync(path)) assert.equal(text(path), source, path);
  else writeFileSync(path, source, { flag: 'wx' });
  console.log(path, sha(source));
}
