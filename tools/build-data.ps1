# Mirrors every data/*.json into data/*.js (window.DECK_DATA) so decks also work
# when opened straight from disk (file://), where fetch() is blocked.
# Run after every edit to a JSON file:  powershell -File tools\build-data.ps1
$root = Split-Path -Parent $PSScriptRoot
Get-ChildItem (Join-Path $root "data") -Filter *.json | ForEach-Object {
  $json = [System.IO.File]::ReadAllText($_.FullName)
  $null = $json | ConvertFrom-Json   # fails loudly if the JSON is invalid
  $out  = "/* GENERATED from $($_.Name) by tools/build-data.ps1. Edit the JSON, not this file. */`nwindow.DECK_DATA = $json;`n"
  $js = [System.IO.Path]::ChangeExtension($_.FullName, ".js")
  [System.IO.File]::WriteAllText($js, $out, (New-Object System.Text.UTF8Encoding $false))
  Write-Host "data/$([System.IO.Path]::GetFileName($js)) updated"
}
