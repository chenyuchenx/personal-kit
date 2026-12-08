# YUCHENX Herdr 安裝（Windows PowerShell）。先備份現有設定，再把 herdr-app\ 的內容放進 Herdr 設定資料夾。
# 只裝側邊欄（yuchenx-side、cmux-side）；分頁列、窗格標題、右側面板用 Herdr 內建的。
# 執行：雙擊「安裝-Windows.bat」，或在此資料夾的終端機輸入  powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
$ErrorActionPreference = "Stop"
$Kit = Join-Path $PSScriptRoot "herdr-app"
$Dest = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME ".config\herdr-app" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$Bk = "$Dest.backup-" + (Get-Date -Format "yyyyMMdd-HHmmss")
Copy-Item -Recurse $Dest $Bk; Write-Host "已備份原設定到 $Bk"
foreach ($d in "mods","layouts","themes") { New-Item -ItemType Directory -Force -Path (Join-Path $Dest $d) | Out-Null }

Copy-Item -Recurse -Force (Join-Path $Kit "mods\*") (Join-Path $Dest "mods")
# 舊版安裝包放進來、現在不用的 mods，移除（上面已備份）。
foreach ($m in "web", "web-open", "yuchenx-tabs", "yuchenx-new-menu", "yuchenx-pane") {
  $p = Join-Path $Dest "mods\$m"
  if (Test-Path $p) { Remove-Item -Recurse -Force $p; Write-Host "已移除 mods\$m" }
}

Copy-Item -Force (Join-Path $Kit "layouts\yuchenx.json") (Join-Path $Dest "layouts\yuchenx.json")
Copy-Item -Force (Join-Path $Kit "keys.json") (Join-Path $Dest "keys.json")
Copy-Item -Force (Join-Path $Kit "themes\*.json") (Join-Path $Dest "themes")

$sp = Join-Path $Dest "settings.json"
$s = if (Test-Path $sp) { Get-Content $sp -Raw | ConvertFrom-Json } else { [pscustomobject]@{} }
$m = Get-Content (Join-Path $Kit "settings.merge.json") -Raw | ConvertFrom-Json
foreach ($p in $m.PSObject.Properties) { $s | Add-Member -Force -NotePropertyName $p.Name -NotePropertyValue $p.Value }
$s | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $sp

Write-Host "完成。請重新開啟 Herdr。"
