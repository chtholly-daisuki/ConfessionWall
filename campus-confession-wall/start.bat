@echo off
chcp 65001 >nul
echo ========================================
echo    校园表白墙 - 快速启动
echo ========================================
echo.

echo 正在启动后端服务...
start "表白墙后端" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 3 /nobreak >nul

echo 正在启动前端服务...
start "表白墙前端" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo    启动完成! 🎉
echo ========================================
echo.
echo 🌐 前端地址: http://localhost:5173
echo 🔌 后端地址: http://localhost:3000
echo.
echo 💡 提示: 
echo    - 两个窗口将自动打开
echo    - 请等待服务完全启动后再访问
echo    - 按 Ctrl+C 可停止服务
echo.
echo 按任意键打开浏览器...
pause >nul
start http://localhost:5173
