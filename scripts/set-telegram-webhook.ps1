param(
  [Parameter(Mandatory = $true)]
  [string]$RenderUrl,

  [string]$EnvFile = ".env.render.local"
)

$ErrorActionPreference = "Stop"

if (!(Test-Path -LiteralPath $EnvFile)) {
  throw "Env file not found: $EnvFile"
}

Get-Content -LiteralPath $EnvFile | ForEach-Object {
  $line = $_.Trim()
  if (!$line -or $line.StartsWith("#") -or !$line.Contains("=")) {
    return
  }
  $parts = $line.Split("=", 2)
  [Environment]::SetEnvironmentVariable($parts[0].Trim(), $parts[1].Trim(), "Process")
}

$token = $env:TELEGRAM_BOT_TOKEN
$secret = $env:WEBHOOK_SECRET

if (!$token) {
  throw "TELEGRAM_BOT_TOKEN missing in $EnvFile"
}

if (!$secret) {
  throw "WEBHOOK_SECRET missing in $EnvFile"
}

$cleanRenderUrl = $RenderUrl.TrimEnd("/")
$webhookUrl = "$cleanRenderUrl/api/telegram/webhook"

$body = @{
  url = $webhookUrl
  secret_token = $secret
  allowed_updates = @("message", "callback_query", "poll_answer")
} | ConvertTo-Json -Compress

$result = Invoke-RestMethod `
  -Method Post `
  -Uri "https://api.telegram.org/bot$token/setWebhook" `
  -ContentType "application/json" `
  -Body $body

$info = Invoke-RestMethod -Uri "https://api.telegram.org/bot$token/getWebhookInfo"

[pscustomobject]@{
  SetWebhookOk = $result.ok
  WebhookUrl = $info.result.url
  PendingUpdateCount = $info.result.pending_update_count
  LastErrorDate = $info.result.last_error_date
  LastErrorMessage = $info.result.last_error_message
}
