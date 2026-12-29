# Serves the deck at http://localhost:8765 (fetches the JSON live).
param([int]$Port = 8765)
$root = Split-Path -Parent $PSScriptRoot
Write-Host "Serving $root at http://localhost:$Port  (Ctrl+C to stop)"
py -m http.server $Port --bind 127.0.0.1 --directory "$root"
