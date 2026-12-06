# Launch Codex with a profile dedicated to this checkout.
$projectRoot = Split-Path -Parent $PSScriptRoot
$projectProfile = Join-Path $projectRoot '.codex-local'
$previousCodexProfile = [Environment]::GetEnvironmentVariable('CODEX_HOME', 'Process')
$codexCommand = Get-Command codex -ErrorAction Stop

New-Item -ItemType Directory -Path $projectProfile -Force -ErrorAction Stop | Out-Null

try {
    $env:CODEX_HOME = $projectProfile
    Push-Location -LiteralPath $projectRoot
    try {
        & $codexCommand --no-daemon -C $projectRoot @args
        $codexExitCode = $LASTEXITCODE
    } finally {
        Pop-Location
    }
} finally {
    [Environment]::SetEnvironmentVariable('CODEX_HOME', $previousCodexProfile, 'Process')
}

exit $codexExitCode
