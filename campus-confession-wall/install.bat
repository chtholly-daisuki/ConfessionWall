@echo off
chcp 65001 >nul
echo ========================================
echo    校园表白墙 - 快速安装脚本
echo ========================================
echo.

echo [1/4] 检查环境...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到 Node.js，请先安装 Node.js 16+
    pause
    exit /b 1
)

where mysql >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  警告: 未检测到 MySQL，请确保已安装 MySQL 8.0+
)

echo ✅ Node.js 已安装
node --version
echo.

echo [2/4] 安装后端依赖...
cd backend
if not exist node_modules (
    echo 正在安装后端依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 后端依赖安装失败
        pause
        exit /b 1
    )
    echo ✅ 后端依赖安装完成
) else (
    echo ✅ 后端依赖已存在
)
cd ..
echo.

echo [3/4] 安装前端依赖...
cd frontend
if not exist node_modules (
    echo 正在安装前端依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 前端依赖安装失败
        pause
        exit /b 1
    )
    echo ✅ 前端依赖安装完成
) else (
    echo ✅ 前端依赖已存在
)
cd ..
echo.

echo [4/4] 创建上传目录...
if not exist backend\uploads (
    mkdir backend\uploads
    echo ✅ 上传目录创建完成
) else (
    echo ✅ 上传目录已存在
)
echo.

echo ========================================
echo    安装完成! 🎉
echo ========================================
echo.
echo 📝 下一步操作:
echo.
echo 1. 创建数据库:
echo    mysql -u root -p
echo    CREATE DATABASE campus_confession;
echo    exit
echo.
echo 2. 导入数据库结构:
echo    Get-Content backend\src\database\schema.sql ^| mysql -u root -p campus_confession
echo.
echo 3. 修改数据库配置:
echo    编辑 backend\.env 文件，设置正确的数据库密码
echo.
echo 4. 启动项目:
echo    - 后端: cd backend ^&^& npm run dev
echo    - 前端: cd frontend ^&^& npm run dev
echo.
echo 详细说明请查看 START_HERE.md
echo.
pause
