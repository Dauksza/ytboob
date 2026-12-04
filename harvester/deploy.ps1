param(
    [string[]]$ApprovedChannelIds = @(),
    [switch]$EnableAuthorizedPolling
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
    & npx --yes wrangler@4.171.0 @args
    if ($LASTEXITCODE -ne 0) { throw "Wrangler failed: $LASTEXITCODE" }
}
Push-Location $PSScriptRoot
try {
    # Never use the parent site's config or its Durable Object binding.
    $config = Get-Content 'wrangler.example.jsonc' -Raw | ConvertFrom-Json
    $config.PSObject.Properties.Remove('d1_databases')
    $config | Add-Member -NotePropertyName account_id -NotePropertyValue 'aec48fde068bbf081c13b0a8c1e898f2'
    $config | Add-Member -NotePropertyName observability -NotePropertyValue @{ enabled = $true }
    $config.triggers.crons = @()
    $config.vars.AUTHORIZED_FEED_POLLING = 'false'
    $config.vars.APPROVED_CHANNEL_IDS = '[]'
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $absoluteConfig = Join-Path $PSScriptRoot $configPath
    [System.IO.File]::WriteAllText($absoluteConfig, ($config | ConvertTo-Json -Depth 10), $utf8)
    $list = @(Invoke-Wrangler d1 list --json --config $configPath | Out-String | ConvertFrom-Json)
    $db = @($list | Where-Object { $_.name -ceq $name })
    if ($db.Count -eq 0) {
        Invoke-Wrangler d1 create $name --no-update-config --config $configPath
        $list = @(Invoke-Wrangler d1 list --json --config $configPath | Out-String | ConvertFrom-Json)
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
