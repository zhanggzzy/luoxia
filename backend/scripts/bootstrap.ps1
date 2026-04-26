$ErrorActionPreference = "Stop"

$venvPath = Join-Path $PSScriptRoot "..\.venv"
if (-not (Test-Path $venvPath)) {
  python -m venv $venvPath
}

$pythonPath = Join-Path $venvPath "Scripts\python.exe"
& $pythonPath -m pip install --upgrade pip
& $pythonPath -m pip install -e "..\.[dev]"
Write-Host "Backend environment ready at $venvPath"
