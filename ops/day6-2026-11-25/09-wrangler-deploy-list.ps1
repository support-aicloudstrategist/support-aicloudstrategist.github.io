# Day 6+ — list Cloudflare Pages deployments without a false non-zero exit
# Wrangler often prints UI chrome to stderr; piping/truncating can make $LASTEXITCODE look like -1
# even when the list succeeded. This script captures output and exits 0 when rows are present.
# Does NOT deploy — list/verify only.
$ErrorActionPreference = 'Continue'
$out = & npx wrangler pages deployment list --project-name=aicloudstrategist-site 2>&1
$text = ($out | Out-String)
Write-Host $text

# Prefer newest PDF rebuild commit; fall back to Day 6 publish commit.
$expected = @('92a38cd', '5c55ee1')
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
