param(
  [Parameter(Position = 0)]
  [string]$File
)

if ([string]::IsNullOrWhiteSpace($File)) { exit 0 }

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$runner = Join-Path $scriptDir 'run-hook.js'

& node $runner spec-change-refs $File
exit $LASTEXITCODE
