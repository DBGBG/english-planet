@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 英语小星球

set "PORT=8765"
set "PY="

where python >nul 2>nul
if not errorlevel 1 set "PY=python"
if not defined PY (
  where py >nul 2>nul
  if not errorlevel 1 set "PY=py -3"
)

if not defined PY (
  echo.
  echo 没有找到 Python，将直接用浏览器打开 index.html。
  echo 学一学、听一听、连一连都能正常使用；「开口说」会自动变成手动模式。
  echo.
  start "" "%~dp0index.html"
  timeout /t 3 /nobreak >nul
  exit /b 0
)

echo.
echo   正在启动「英语小星球」...
echo   访问地址：http://localhost:%PORT%/
echo.

start "english-planet-server" /min cmd /c "%PY% -m http.server %PORT%"
timeout /t 1 /nobreak >nul
start "" "http://localhost:%PORT%/"

powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -ne $null -and $_.NetAdapter.Status -eq 'Up' } | Select-Object -First 1).IPv4Address.IPAddress" > "%TEMP%\ep_lan_ip.txt" 2>nul
set /p LANIP=<"%TEMP%\ep_lan_ip.txt"
del "%TEMP%\ep_lan_ip.txt" >nul 2>nul

echo   浏览器应该已经自动打开了。
echo   如果没有打开，请手动在浏览器地址栏输入：http://localhost:%PORT%/
if defined LANIP echo   同一 Wi-Fi 下的平板/手机可以打开：http://%LANIP%:%PORT%/ （平板上的语音识别和离线缓存不可用）
echo.
echo   不想玩的时候，关闭那个最小化的 english-planet-server 窗口即可停止服务器。
echo   本窗口可以关掉了。
echo.
pause >nul
