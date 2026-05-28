$ErrorActionPreference = 'SilentlyContinue'
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }

try {
    $data = $raw | ConvertFrom-Json
} catch {
    exit 0
}

$prompt = $data.prompt
if (-not $prompt) { exit 0 }

$configPath = Join-Path $PSScriptRoot 'remind-standards.json'
if (-not (Test-Path $configPath)) { exit 0 }

try {
    $config = Get-Content -Raw -Encoding UTF8 -Path $configPath | ConvertFrom-Json
} catch {
    exit 0
}

$hit = $false
foreach ($k in $config.keywords) {
    if ($prompt -like "*$k*") { $hit = $true; break }
}

if (-not $hit) { exit 0 }

Write-Output $config.reminder
exit 0
