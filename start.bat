@echo off
title Emi's World 3D RPG Local Server (8790)
echo ===================================================
echo   艾米的奇幻世界 3D RPG 本地启动器 (http://localhost:8790)
echo   按 Ctrl+C 可停止本地服务
echo ===================================================
start "" http://localhost:8790/index.html
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8790
) else (
  npx --yes serve -l 8790 .
)
