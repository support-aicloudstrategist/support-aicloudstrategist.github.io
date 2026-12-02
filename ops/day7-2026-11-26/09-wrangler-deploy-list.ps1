# Day 7 — list Cloudflare Pages deployments (no deploy)
# Usage: powershell -File ops/day7-2026-11-26/09-wrangler-deploy-list.ps1
$ErrorActionPreference = 'Continue'
$out = & npx wrangler pages deployment list --project-name=aicloudstrategist-site 2>&1
$text = ($out | Out-String)
Write-Host $text

$expected = @('05a20a8', '19e790b', '07ac492', '18b99e2')
$found = $false
foreach ($sha in $expected) {
  if ($text -match [regex]::Escape($sha)) {
    Write-Host "PASS commit $sha appears in deployment list"
    $found = $true
    break
  }
}
if (-not $found) {
  Write-Host "WARN expected deploy SHAs not seen in first page of deployment list"
}

if ($text -match 'Production') {
  exit 0
}

Write-Host 'FAIL no Production rows returned'
exit 1
