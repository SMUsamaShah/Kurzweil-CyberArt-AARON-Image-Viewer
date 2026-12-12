# Run in a fresh powershell.exe process. Forward the usual runner options.
param([switch]$PrepareOnly)
$ErrorActionPreference = 'Stop'
$runner = Join-Path $PSScriptRoot 'run-local-scene-state-required-probe.ps1'
if ((Get-FileHash -LiteralPath $runner).Hash -ne 'ea40ed24d91e98015d7b55dd26589974c7ba9cd5ac07f448408910c54b2db542') {
    throw 'Review the changed base runner before updating the isolated launch adapter'
}
$source = [IO.File]::ReadAllText($runner)
$helper = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'AaronDesktop.cs'))
$start = $source.IndexOf('    $process = Start-Process')
$end = $source.IndexOf('    $deadline =', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing launcher' }
$launch = @"
    `$process = [AaronDesktop]::Start(`$runtime, (Join-Path 'C:\temp' `$launchSourceName), `$output)
"@
$source = $source.Substring(0,$start) + $launch + "`n" + $source.Substring($end)
$source = $source.Replace('    runId = $RunId', "    isolatedDesktop = 'screen-saver'`n    runId = `$RunId")
$source = $source.Replace('[void]$process.WaitForExit(10000)', '[void]$process.WaitForExit(10000); [AaronDesktop]::Release()')
$compile = "Add-Type -TypeDefinition @'`n$helper`n'@`n"
$source = $source.Replace('Set-StrictMode -Version Latest', $compile + 'Set-StrictMode -Version Latest')
# Preserve the exact launched script, including the helper, for hash verification.
$dir = [IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot '..\artifacts')).FullName
$digest = 'cce4fcdb0a85b75f808b3ce454379bd3c0ffb91dad313bf3a5266aeb73197965'
$file = Join-Path $dir ("isolated-$digest.ps1")
if (-not (Test-Path -LiteralPath $file)) {
    $stream = [IO.File]::Open($file, 'CreateNew', 'Write', 'None')
    try {
        $bytes = [Text.Encoding]::UTF8.GetBytes($source)
        $stream.Write($bytes, 0, $bytes.Length)
    } finally { $stream.Dispose() }
}
if ([IO.File]::ReadAllText($file) -cne $source -or (Get-FileHash -LiteralPath $file).Hash -ne $digest) {
    throw 'Isolated runner differs from validated source. Check helper, wrapper and line endings.'
}
Write-Host "Isolated runner: $file"
if ($PrepareOnly) { return }
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $file @args
exit $LASTEXITCODE
