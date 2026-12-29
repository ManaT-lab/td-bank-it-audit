# Bundles a deck into ONE self-contained HTML file: CSS, fonts (base64), libraries
# and data are inlined, so the file opens offline by double-click and can be emailed.
#   powershell -File tools\bundle.ps1                      -> dist\TD-Bank-IT-Audit.html
#   powershell -File tools\bundle.ps1 -Page demo.html -Out dist\demo.html
param([string]$Page = "index.html", [string]$Out = "dist\TD-Bank-IT-Audit.html")
$root = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot "build-data.ps1") | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText((Join-Path $root $Page))

function Get-InlineCss([string]$rel) {
  $path = Join-Path $root $rel
  $dir  = Split-Path -Parent $path
  $css  = [IO.File]::ReadAllText($path)
  # url("vendor/fonts/x.woff2") -> data URI
  [regex]::Replace($css, 'url\("?([^")]+\.woff2)"?\)', {
    param($m)
    $f = Join-Path $dir $m.Groups[1].Value
    if (Test-Path $f) { 'url("data:font/woff2;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($f)) + '")' } else { $m.Value }
  })
}

$html = [regex]::Replace($html, '<link rel="stylesheet" href="([^"]+)">', {
  param($m) "<style>`n" + (Get-InlineCss $m.Groups[1].Value) + "`n</style>"
})
$html = [regex]::Replace($html, '<script src="([^"]+)"></script>', {
  param($m)
  $js = [IO.File]::ReadAllText((Join-Path $root $m.Groups[1].Value)).Replace("</script", "<\/script")
  "<script>/* $($m.Groups[1].Value) */`n" + $js + "`n</script>"
})

$html = $html.Replace("<body ", "<body data-bundled ")   # data is inline: skip the JSON fetch
$outPath = Join-Path $root $Out
New-Item -ItemType Directory -Force (Split-Path $outPath) | Out-Null
[IO.File]::WriteAllText($outPath, $html, $utf8)
Write-Host "Bundled: $outPath ($([math]::Round((Get-Item $outPath).Length/1KB)) KB)"
