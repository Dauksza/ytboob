param(
    [string[]]$ApprovedChannelIds = @(),
    [switch]$EnableAuthorizedPolling,
    [string]$AccountId = $env:CLOUDFLARE_ACCOUNT_ID
)
$ErrorActionPreference = 'Stop'
$name = 'ytboob-catalog-review'
$configPath = 'wrangler.harvester.jsonc'
$ids = @($ApprovedChannelIds | Sort-Object -Unique)
if ($ids.Count -gt 128 -or @($ids | Where-Object { $_ -cnotmatch '^UC[A-Za-z0-9_-]{22}$' }).Count -gt 0) {
    throw 'Supply at most 128 valid UC channel IDs.'
}
if ($EnableAuthorizedPolling -and $ids.Count -eq 0) {
    throw 'Authorized polling requires at least one authorized channel ID.'
}
if ($ids.Count -gt 0 -and -not $EnableAuthorizedPolling) {
    throw 'Specify -EnableAuthorizedPolling only if automated feed access is authorized.'
}
function Invoke-Wrangler {
    & npx.cmd --yes wrangler@4.171.0 @args
    if ($LASTEXITCODE -ne 0) { throw "Wrangler failed: $LASTEXITCODE" }
}
function Invoke-WranglerJson {
    $output = @(& npx.cmd --yes wrangler@4.171.0 @args)
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        throw "Wrangler command failed ($exitCode). Check authentication with npx wrangler whoami."
    }
    $raw = ($output -join [Environment]::NewLine).Trim()
    if (-not $raw -or ($raw[0] -ne '[' -and $raw[0] -ne '{')) {
        throw 'Wrangler returned non-JSON output. Authenticate with npx wrangler login and check account access.'
    }
    try { ConvertFrom-Json -InputObject $raw -ErrorAction Stop }
    catch { throw 'Wrangler returned invalid JSON. No database will be created from this response.' }
}
Push-Location $PSScriptRoot
try {
    # Authenticate before touching any remote resource.
    try { $null = Invoke-WranglerJson whoami --json }
    catch {
        Write-Host 'Cloudflare authentication required. Opening Wrangler login...'
        Invoke-Wrangler login
        $null = Invoke-WranglerJson whoami --json
    }
    if (-not $AccountId) {
        Invoke-Wrangler whoami
        $AccountId = (Read-Host 'Enter the Cloudflare account ID that owns ytboob.net').Trim()
    }
    if ($AccountId -cnotmatch '^[0-9a-fA-F]{32}$') {
        throw 'Invalid Cloudflare account ID.'
    }
    $null = Invoke-WranglerJson whoami --account $AccountId --json
    # Never use the parent site's config or its Durable Object binding.
    $config = Get-Content 'wrangler.example.jsonc' -Raw | ConvertFrom-Json
    $config.PSObject.Properties.Remove('d1_databases')
    $config | Add-Member -NotePropertyName account_id -NotePropertyValue $AccountId
    $config | Add-Member -NotePropertyName observability -NotePropertyValue @{ enabled = $true }
    $config.triggers.crons = @()
    $config.vars.AUTHORIZED_FEED_POLLING = 'false'
    $config.vars.APPROVED_CHANNEL_IDS = '[]'
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $absoluteConfig = Join-Path $PSScriptRoot $configPath
    [System.IO.File]::WriteAllText($absoluteConfig, ($config | ConvertTo-Json -Depth 10), $utf8)
    $list = @(Invoke-WranglerJson d1 list --json --config $configPath)
    $db = @($list | Where-Object { $_.name -ceq $name })
    if ($db.Count -eq 0) {
        Invoke-Wrangler d1 create $name --no-update-config --config $configPath
        $list = @(Invoke-WranglerJson d1 list --json --config $configPath)
        $db = @($list | Where-Object { $_.name -ceq $name })
    }
    if ($db.Count -ne 1 -or $db[0].uuid -notmatch '^[0-9a-fA-F-]{36}$') {
        throw 'Could not uniquely verify the review database UUID.'
    }
    $config | Add-Member -NotePropertyName d1_databases -NotePropertyValue @(@{
        binding='REVIEW_DB'; database_name=$name; database_id=$db[0].uuid
    })
    if ($EnableAuthorizedPolling) {
        $config.vars.AUTHORIZED_FEED_POLLING = 'true'
        $config.vars.APPROVED_CHANNEL_IDS = ConvertTo-Json -InputObject @($ids) -Compress
        $config.triggers.crons = @('0 */6 * * *')
    }
    [System.IO.File]::WriteAllText($absoluteConfig, ($config | ConvertTo-Json -Depth 10), $utf8)
    Invoke-Wrangler d1 execute $name --remote --file schema.sql --yes --config $configPath
    Invoke-Wrangler d1 execute $name --remote --command 'SELECT COUNT(*) AS candidates FROM review_queue' --config $configPath
    Invoke-Wrangler deploy --config $configPath
    Write-Host "Review Worker deployed: $name. Polling enabled: $($EnableAuthorizedPolling.IsPresent)."
    Write-Host 'No production Worker or counter configuration changed.'
} finally {
    Pop-Location
}
