@echo off
chcp 65001 >nul
rem YUCHENX Herdr 安裝：雙擊執行。實際動作在 install-windows.ps1（先備份再複製設定）。
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-windows.ps1"
pause
