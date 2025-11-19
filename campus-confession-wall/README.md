# 校园表白墙项目

一个功能完整、设计精美的校园表白墙全栈应用。

## 技术栈

### 前端
- Vue 3 + TypeScript
- Vite
- Pinia (状态管理)
- Vue Router
- Axios
- Tailwind CSS
- Element Plus (UI组件库)

### 后端
- Node.js + Express
- TypeScript
- MySQL
- JWT (身份认证)
- Multer (文件上传)
- Sharp (图片处理)
- node-cron (定时任务)

## 功能特性

### 基础功能
✅ 用户注册/登录/个人资料管理
✅ 头像上传
✅ 发布表白(匿名/实名, 公开/私密)
✅ 表白管理(编辑/删除)
✅ 社区浏览
✅ 拉黑功能
✅ 图片上传(最多9张)
✅ 评论和回复功能

### 提高功能
✅ 图片去重存储(基于MD5)
✅ 自定义主题色和字体大小
✅ 定时发送表白
✅ 点赞/取消点赞
✅ 热度榜单(点赞×3 + 浏览量×2)
✅ 精美UI设计

## 快速开始

### 环境要求
- Node.js >= 16
- MySQL >= 8.0
- npm or yarn

### 安装步骤

#### 1. 数据库配置
```sql
CREATE DATABASE campus_confession;
```

然后运行 `backend/src/database/schema.sql` 初始化数据库表。

#### 2. 后端配置
```bash
cd backend
npm install
cp .env.example .env
# 修改 .env 文件中的数据库配置
npm run dev
```

#### 3. 前端配置
```bash
cd frontend
npm install
npm run dev
```

#### 4. 访问应用
- 前端: http://localhost:5173
- 后端API: http://localhost:3000

## 部署指南

详见 `DEPLOYMENT.md`

## 项目结构

```
campus-confession-wall/
├── frontend/           # Vue前端项目
│   ├── src/
│   │   ├── api/       # API调用
│   │   ├── components/# 组件
│   │   ├── views/     # 页面
│   │   ├── stores/    # Pinia状态管理
│   │   ├── router/    # 路由配置
│   │   ├── types/     # TypeScript类型
│   │   └── utils/     # 工具函数
│   └── package.json
│
├── backend/           # Express后端项目
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   ├── utils/        # 工具函数
│   │   ├── database/     # 数据库配置
│   │   └── services/     # 业务逻辑
│   └── package.json
│
└── README.md
```

## 开发者

chtholly_daisuki © 2025
