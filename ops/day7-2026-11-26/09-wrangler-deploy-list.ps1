# Day 7 — list Cloudflare Pages deployments (no deploy)
# Usage: powershell -File ops/day7-2026-11-26/09-wrangler-deploy-list.ps1
$ErrorActionPreference = 'Continue'
$out = & npx wrangler pages deployment list --project-name=aicloudstrategist-site 2>&1
$text = ($out | Out-String)
Write-Host $text

$expected = @('18b99e2', '92a38cd', '5c55ee1')
$found = $false
foreach ($sha in $expected) {
  if ($text -match [regex]::Escape($sha)) {
    Write-Host "PASS commit $sha appears in deployment list"
    $found = $true
    break
  }
}
if (-not $found) {
  Write-Host "WARN neither 92a38cd nor 5c55ee1 seen in first page of deployment list"
}

if ($text -match 'Production') {
  exit 0
}

Write-Host 'FAIL no Production rows returned'
exit 1
