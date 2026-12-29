# Static PDF export: every slide at its final step, one page per slide.
# Uses headless Edge (or Chrome) against the local server.
#   powershell -File tools\export-pdf.ps1            -> export\deck.pdf
param([int]$Port = 8766, [string]$Out = "export\deck.pdf")
$root = Split-Path -Parent $PSScriptRoot
$browser = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Edge or Chrome not found" }

$server = Start-Process py -ArgumentList "-m","http.server","$Port","--bind","127.0.0.1","--directory","`"$root`"" -PassThru -WindowStyle Hidden
try {
  # wait until the server answers
  for ($i=0; $i -lt 40; $i++) { try { Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$Port/index.html" -TimeoutSec 1 | Out-Null; break } catch { Start-Sleep -Milliseconds 250 } }
  $outPath = Join-Path $root $Out
  New-Item -ItemType Directory -Force (Split-Path $outPath) | Out-Null
  $profileDir = Join-Path $env:TEMP "ledger-pdf-profile"
  # Headless Chromium occasionally prints before the deck has laid out (a blank ~1 KB file),
  # so retry until the PDF has real content.
  for ($try = 1; $try -le 4; $try++) {
    if (Test-Path $profileDir) { Remove-Item -Recurse -Force $profileDir }   # no stale CSS/JS cache
    if (Test-Path $outPath) { Remove-Item -Force $outPath }
    & $browser --headless=new --disable-gpu --no-first-run "--user-data-dir=$profileDir" `
      --run-all-compositor-stages-before-draw --virtual-time-budget=30000 `
      --no-pdf-header-footer "--print-to-pdf=$outPath" "http://127.0.0.1:$Port/index.html?print-pdf" | Out-Null
    if ((Test-Path $outPath) -and (Get-Item $outPath).Length -gt 50KB) { break }
    Write-Host "Attempt $try produced an empty PDF, retrying..."
  }
  Start-Sleep -Seconds 1
  if (Test-Path $outPath) { Write-Host "PDF written: $outPath ($([math]::Round((Get-Item $outPath).Length/1KB)) KB)" }
  else { throw "PDF was not produced" }
} finally {
  Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
}
