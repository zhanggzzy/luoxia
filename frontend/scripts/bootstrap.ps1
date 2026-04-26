$ErrorActionPreference = "Stop"

Push-Location (Join-Path $PSScriptRoot "..")
try {
  npm install
  Write-Host "Frontend dependencies installed in project-local node_modules"
}
finally {
  Pop-Location
}
