param(
  [Parameter(Position = 0)]
  [string]$File
)

if ([string]::IsNullOrWhiteSpace($File)) { exit 0 }

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$runner = Join-Path $scriptDir 'run-hook.js'

& node $runner prd-ui-scan $File
exit $LASTEXITCODE
