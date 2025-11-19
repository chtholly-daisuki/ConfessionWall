# 快速启动指南

## 本地开发环境启动

### 1. 安装依赖

#### 后端
```bash
cd backend
npm install
```

#### 前端
```bash
cd frontend
npm install
```

### 2. 配置数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行数据库脚本
source backend/src/database/schema.sql
```

### 3. 配置环境变量

```bash
cd backend
cp .env.example .env
```

修改 `.env` 文件中的数据库配置:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=campus_confession
```

### 4. 启动服务

#### 启动后端 (终端1)
```bash
cd backend
npm run dev
```
后端将运行在 http://localhost:3000

#### 启动前端 (终端2)
```bash
cd frontend
npm run dev
```
前端将运行在 http://localhost:5173

### 5. 访问应用

打开浏览器访问: http://localhost:5173

### 6. 测试账号 (可选)

你可以注册新账号,或使用以下 SQL 创建测试账号:

```sql
-- 密码为: test123
INSERT INTO users (username, nickname, email, password) 
VALUES ('test', '测试用户', 'test@example.com', '$2b$10$XqjVZZ5ZqZ5ZqZ5ZqZ5ZqOK7qZ5ZqZ5ZqZ5ZqZ5ZqZ5ZqZ5ZqZ5Zq');
```

## 项目结构

```
campus-confession-wall/
├── backend/                 # 后端项目
│   ├── src/
│   │   ├── controllers/     # 控制器
│   │   ├── database/        # 数据库配置
│   │   ├── middleware/      # 中间件
│   │   ├── routes/          # 路由
│   │   ├── services/        # 服务 (定时任务)
│   │   ├── types/           # TypeScript 类型
│   │   ├── utils/           # 工具函数
│   │   └── server.ts        # 入口文件
│   ├── .env.example         # 环境变量示例
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                # 前端项目
│   ├── src/
│   │   ├── api/            # API 调用
│   │   ├── layouts/        # 布局组件
│   │   ├── stores/         # Pinia 状态管理
│   │   ├── types/          # TypeScript 类型
│   │   ├── utils/          # 工具函数
│   │   ├── views/          # 页面组件
│   │   ├── App.vue         # 根组件
│   │   ├── main.ts         # 入口文件
│   │   ├── router/         # 路由配置
│   │   └── style.css       # 全局样式
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── README.md               # 项目说明
└── DEPLOYMENT.md           # 部署指南
```

## 功能清单

### 已实现功能

#### 基础功能
- ✅ 用户注册/登录
- ✅ 个人资料管理 (昵称、邮箱、密码)
- ✅ 头像上传
- ✅ 发布表白 (匿名/实名, 公开/私密)
- ✅ 表白管理 (查看、删除)
- ✅ 社区浏览
- ✅ 拉黑功能
- ✅ 图片上传 (最多9张)
- ✅ 评论功能
- ✅ 回复评论

#### 提高功能
- ✅ 图片去重存储 (基于 MD5 哈希)
- ✅ 自定义字体大小
- ✅ 自定义主题色
- ✅ 定时发送表白
- ✅ 点赞/取消点赞
- ✅ 热度榜单 (点赞数×3 + 浏览量×2)
- ✅ 精美 UI 设计

### 技术特性

- **前端**: Vue 3 + TypeScript + Vite + Pinia + Element Plus + Tailwind CSS
- **后端**: Node.js + Express + TypeScript + MySQL
- **认证**: JWT Token
- **文件上传**: Multer + Sharp
- **图片去重**: MD5 哈希值
- **定时任务**: node-cron
- **样式**: 渐变背景、毛玻璃效果、流畅动画

## 开发注意事项

### 1. 环境变量

- 确保 `.env` 文件正确配置
- 不要提交 `.env` 到版本控制

### 2. 数据库

- 确保 MySQL 服务运行
- 数据库字符集使用 utf8mb4

### 3. 跨域问题

前端开发时,Vite 已配置代理,无需担心跨域问题。

### 4. 图片上传

- 上传目录: `backend/uploads/`
- 最大文件大小: 10MB
- 支持格式: JPEG, JPG, PNG, GIF, WebP

### 5. 热更新

- 前端: 修改代码自动刷新
- 后端: 使用 nodemon 自动重启

## 常用命令

### 后端

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start

# 初始化数据库
npm run db:init
```

### 前端

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

## API 文档

### 认证接口

- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户信息
- `PUT /api/auth/profile` - 更新个人信息
- `PUT /api/auth/password` - 修改密码
- `POST /api/auth/avatar` - 上传头像

### 表白接口

- `GET /api/confessions` - 获取表白列表
- `GET /api/confessions/hot` - 获取热门表白
- `GET /api/confessions/:id` - 获取表白详情
- `GET /api/confessions/my/list` - 获取我的表白
- `POST /api/confessions` - 创建表白
- `PUT /api/confessions/:id` - 更新表白
- `DELETE /api/confessions/:id` - 删除表白
- `POST /api/confessions/:id/like` - 点赞/取消点赞

### 评论接口

- `GET /api/comments/:confession_id` - 获取评论列表
- `POST /api/comments` - 创建评论
- `DELETE /api/comments/:id` - 删除评论

### 拉黑接口

- `POST /api/blacklist/block` - 拉黑用户
- `POST /api/blacklist/unblock` - 取消拉黑
- `GET /api/blacklist` - 获取拉黑列表

## 疑难解答

### Q: 启动后端报错 "找不到模块"

A: 确保已执行 `npm install` 安装依赖

### Q: 数据库连接失败

A: 检查 MySQL 服务是否运行,以及 `.env` 中的数据库配置是否正确

### Q: 图片上传失败

A: 确保 `backend/uploads/` 目录存在且有写入权限

### Q: 前端页面空白

A: 检查浏览器控制台是否有错误,确认后端服务是否正常运行

## 联系与反馈

如有问题或建议,欢迎提 Issue 或 PR!

---

祝开发愉快! 💕
