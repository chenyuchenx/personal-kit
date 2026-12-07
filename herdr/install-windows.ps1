# YUCHENX Herdr 安裝（Windows PowerShell）。先備份現有設定，再把 herdr-app\ 的內容放進 Herdr 設定資料夾。
# 執行：在此資料夾按右鍵「在終端機中開啟」，輸入  powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
$ErrorActionPreference = "Stop"
$Kit = Join-Path $PSScriptRoot "herdr-app"
$Dest = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME ".config\herdr-app" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$Bk = "$Dest.backup-" + (Get-Date -Format "yyyyMMdd-HHmmss")
Copy-Item -Recurse $Dest $Bk; Write-Host "已備份原設定到 $Bk"
foreach ($d in "mods","layouts","themes") { New-Item -ItemType Directory -Force -Path (Join-Path $Dest $d) | Out-Null }
Copy-Item -Recurse -Force (Join-Path $Kit "mods\*") (Join-Path $Dest "mods")
Copy-Item -Force (Join-Path $Kit "layouts\yuchenx.json") (Join-Path $Dest "layouts")
Copy-Item -Force (Join-Path $Kit "themes\*.json") (Join-Path $Dest "themes")
Copy-Item -Force (Join-Path $Kit "keys.json") (Join-Path $Dest "keys.json")
$sp = Join-Path $Dest "settings.json"
$s = if (Test-Path $sp) { Get-Content $sp -Raw | ConvertFrom-Json } else { [pscustomobject]@{} }
$m = Get-Content (Join-Path $Kit "settings.merge.json") -Raw | ConvertFrom-Json
foreach ($p in $m.PSObject.Properties) { $s | Add-Member -Force -NotePropertyName $p.Name -NotePropertyValue $p.Value }
$s | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $sp
try { Push-Location (Join-Path $Dest "mods\web"); npm install --silent; Pop-Location } catch { Write-Warning "mods\web 的 npm install 失敗：請先裝 Node.js 再手動執行" }
Write-Host "完成。瀏覽器窗格（mods\web）原本只支援 macOS，請把 README-提示詞.md 的「提示詞」整段貼給 Claude 做 Windows 調整。"
