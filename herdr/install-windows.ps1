# YUCHENX Herdr 安裝（Windows PowerShell）。先備份現有設定，再把 herdr-app\ 的內容放進 Herdr 設定資料夾。
# Windows 版不含瀏覽器窗格（mods\web、mods\web-open 只支援 macOS），版面和快捷鍵用 windows\ 底下的版本。
# 執行：雙擊「安裝-Windows.bat」，或在此資料夾的終端機輸入  powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
$ErrorActionPreference = "Stop"
$Kit = Join-Path $PSScriptRoot "herdr-app"
$Win = Join-Path $PSScriptRoot "windows"
$Dest = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME ".config\herdr-app" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$Bk = "$Dest.backup-" + (Get-Date -Format "yyyyMMdd-HHmmss")
Copy-Item -Recurse $Dest $Bk; Write-Host "已備份原設定到 $Bk"
foreach ($d in "mods","layouts","themes") { New-Item -ItemType Directory -Force -Path (Join-Path $Dest $d) | Out-Null }

$Skip = @("web", "web-open")
Get-ChildItem -Directory (Join-Path $Kit "mods") | Where-Object { $Skip -notcontains $_.Name } | ForEach-Object {
  Copy-Item -Recurse -Force $_.FullName (Join-Path $Dest "mods")
}
# 舊版安裝包會放進瀏覽器窗格，這裡移除（上面已備份）。
foreach ($m in $Skip) {
  $p = Join-Path $Dest "mods\$m"
  if (Test-Path $p) { Remove-Item -Recurse -Force $p; Write-Host "已移除 mods\$m（Windows 不使用瀏覽器窗格）" }
}

Copy-Item -Force (Join-Path $Win "yuchenx.json") (Join-Path $Dest "layouts\yuchenx.json")
Copy-Item -Force (Join-Path $Win "keys.json") (Join-Path $Dest "keys.json")
Copy-Item -Force (Join-Path $Kit "themes\*.json") (Join-Path $Dest "themes")

$sp = Join-Path $Dest "settings.json"
$s = if (Test-Path $sp) { Get-Content $sp -Raw | ConvertFrom-Json } else { [pscustomobject]@{} }
$m = Get-Content (Join-Path $Kit "settings.merge.json") -Raw | ConvertFrom-Json
foreach ($p in $m.PSObject.Properties) { $s | Add-Member -Force -NotePropertyName $p.Name -NotePropertyValue $p.Value }
$s | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $sp

Write-Host "完成。請重新開啟 Herdr。"
