# 🎉 校园表白墙项目已创建成功!

## 📁 项目位置
```
e:\_program_Files\test\campus-confession-wall\
```

## 🚀 快速开始

### 第一步: 安装数据库
请确保已安装 MySQL 8.0 或以上版本

### 第二步: 创建数据库
打开 MySQL 命令行:
```bash
mysql -u root -p
```

执行以下命令:
```sql
CREATE DATABASE campus_confession CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

导入数据库结构:
```bash
# Windows PowerShell
Get-Content backend\src\database\schema.sql | mysql -u root -p campus_confession
```

### 第三步: 配置后端
1. 进入后端目录:
```powershell
cd e:\_program_Files\test\campus-confession-wall\backend
```

2. 修改 .env 文件中的数据库密码:
```powershell
notepad .env
```
将 `DB_PASSWORD=your_mysql_password_here` 改为你的 MySQL 密码

3. 安装依赖:
```powershell
npm install
```

4. 启动后端:
```powershell
npm run dev
```

### 第四步: 配置前端
打开新的 PowerShell 窗口:

1. 进入前端目录:
```powershell
cd e:\_program_Files\test\campus-confession-wall\frontend
```

2. 安装依赖:
```powershell
npm install
```

3. 启动前端:
```powershell
npm run dev
```

### 第五步: 访问应用
打开浏览器访问: http://localhost:5173

## 📚 文档说明

- **README.md** - 项目总览和技术栈介绍
- **QUICKSTART.md** - 快速启动指南和 API 文档
- **DEPLOYMENT.md** - 详细的云服务器部署教程
- **PROJECT_SUMMARY.md** - 项目总结和技术实现详解

## ✨ 主要功能

### 基础功能
✅ 用户注册/登录
✅ 个人资料管理(昵称、邮箱、密码、头像)
✅ 发布表白(匿名/实名, 公开/私密)
✅ 表白管理(查看、删除)
✅ 社区浏览
✅ 拉黑功能
✅ 图片上传(最多9张)
✅ 评论和回复

### 提高功能
✅ 图片去重存储(MD5)
✅ 自定义字体大小和主题色
✅ 定时发送表白
✅ 点赞/取消点赞
✅ 热度榜单(点赞×3 + 浏览×2)
✅ 精美UI设计

## 💡 开发提示

1. **后端运行在**: http://localhost:3000
2. **前端运行在**: http://localhost:5173
3. **上传目录**: backend/uploads/ (会自动创建)
4. **日志查看**: 在后端终端可以看到所有API请求日志

## 🔧 故障排查

### 如果后端启动失败:
1. 检查 MySQL 是否运行
2. 检查 .env 中的数据库配置
3. 确保数据库已创建

### 如果前端启动失败:
1. 确保 Node.js 版本 >= 16
2. 删除 node_modules 重新安装: `rm -r node_modules; npm install`

### 如果图片上传失败:
1. 确保 backend/uploads 目录存在
2. 检查目录权限

## 📞 获取帮助

如有问题,请查看:
1. QUICKSTART.md - 常见问题解答
2. 后端终端的错误信息
3. 浏览器控制台的错误信息

## 🎨 设计亮点

- 渐变色背景 (紫色→粉色)
- 毛玻璃效果卡片
- 流畅的动画过渡
- 响应式设计
- 现代化 UI 组件

## 🚢 部署到生产环境

请参考 DEPLOYMENT.md 文档,了解如何部署到云服务器。

---

祝你使用愉快! 💕

如果觉得这个项目不错,别忘了给个 Star ⭐
