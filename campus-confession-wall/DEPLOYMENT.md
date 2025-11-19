# 部署指南

本文档详细介绍如何将校园表白墙项目部署到云服务器。

## 前置要求

- 一台云服务器 (推荐配置: 2核4G, CentOS 7+ / Ubuntu 20.04+)
- 域名 (可选,用于公网访问)
- MySQL 8.0+
- Node.js 16+
- Nginx

## 一、服务器环境配置

### 1. 安装 Node.js

```bash
# 使用 nvm 安装
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

### 2. 安装 MySQL

```bash
# Ubuntu
sudo apt update
sudo apt install mysql-server

# CentOS
sudo yum install mysql-server

# 启动 MySQL
sudo systemctl start mysql
sudo systemctl enable mysql

# 安全配置
sudo mysql_secure_installation
```

### 3. 安装 Nginx

```bash
# Ubuntu
sudo apt install nginx

# CentOS
sudo yum install nginx

# 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 4. 安装 PM2 (进程管理)

```bash
npm install -g pm2
```

## 二、数据库配置

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库和用户
CREATE DATABASE campus_confession CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'confession_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON campus_confession.* TO 'confession_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 导入数据库结构
mysql -u confession_user -p campus_confession < backend/src/database/schema.sql
```

## 三、后端部署

### 1. 上传代码到服务器

```bash
# 在本地打包
cd backend
tar -czf backend.tar.gz .

# 上传到服务器
scp backend.tar.gz user@your-server-ip:/home/user/

# 在服务器上解压
ssh user@your-server-ip
mkdir -p /var/www/campus-confession/backend
cd /var/www/campus-confession/backend
tar -xzf ~/backend.tar.gz
```

### 2. 配置环境变量

```bash
cd /var/www/campus-confession/backend
cp .env.example .env
nano .env
```

修改 `.env` 文件:

```env
PORT=3000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=3306
DB_USER=confession_user
DB_PASSWORD=your_strong_password
DB_NAME=campus_confession

JWT_SECRET=your_super_secret_jwt_key_replace_with_random_string
JWT_EXPIRES_IN=7d

MAX_FILE_SIZE=10485760
UPLOAD_PATH=/var/www/campus-confession/backend/uploads
```

### 3. 安装依赖并构建

```bash
npm install
npm run build
```

### 4. 创建上传目录

```bash
mkdir -p /var/www/campus-confession/backend/uploads
chmod 755 /var/www/campus-confession/backend/uploads
```

### 5. 使用 PM2 启动

```bash
pm2 start dist/server.js --name "confession-backend"
pm2 save
pm2 startup
```

## 四、前端部署

### 1. 构建前端

在本地开发环境:

```bash
cd frontend
npm install
npm run build
```

### 2. 上传构建文件

```bash
# 打包 dist 文件夹
tar -czf frontend-dist.tar.gz dist/

# 上传到服务器
scp frontend-dist.tar.gz user@your-server-ip:/home/user/

# 在服务器上解压
ssh user@your-server-ip
mkdir -p /var/www/campus-confession/frontend
cd /var/www/campus-confession/frontend
tar -xzf ~/frontend-dist.tar.gz
```

## 五、Nginx 配置

### 1. 创建 Nginx 配置文件

```bash
sudo nano /etc/nginx/sites-available/campus-confession
```

### 2. 配置内容

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名

    # 前端静态文件
    location / {
        root /var/www/campus-confession/frontend/dist;
        try_files $uri $uri/ /index.html;
        
        # 开启 gzip 压缩
        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 图片上传路径
    location /uploads {
        alias /var/www/campus-confession/backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 文件大小限制
    client_max_body_size 20M;
}
```

### 3. 启用配置

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/campus-confession /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl reload nginx
```

## 六、配置 HTTPS (可选但推荐)

### 1. 安装 Certbot

```bash
# Ubuntu
sudo apt install certbot python3-certbot-nginx

# CentOS
sudo yum install certbot python3-certbot-nginx
```

### 2. 获取 SSL 证书

```bash
sudo certbot --nginx -d your-domain.com
```

按照提示完成配置,Certbot 会自动修改 Nginx 配置并添加 SSL 支持。

### 3. 自动续期

```bash
# 测试续期
sudo certbot renew --dry-run

# 添加定时任务
sudo crontab -e
# 添加以下行
0 3 * * * certbot renew --quiet
```

## 七、防火墙配置

```bash
# Ubuntu (UFW)
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
sudo ufw enable

# CentOS (Firewalld)
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --reload
```

## 八、维护和监控

### 1. 查看后端日志

```bash
pm2 logs confession-backend
```

### 2. 重启服务

```bash
# 重启后端
pm2 restart confession-backend

# 重启 Nginx
sudo systemctl restart nginx
```

### 3. 查看服务状态

```bash
pm2 status
sudo systemctl status nginx
sudo systemctl status mysql
```

### 4. 数据库备份

```bash
# 创建备份脚本
nano /home/user/backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/user/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# 备份数据库
mysqldump -u confession_user -p'your_password' campus_confession > $BACKUP_DIR/db_$DATE.sql

# 压缩
gzip $BACKUP_DIR/db_$DATE.sql

# 删除30天前的备份
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +30 -delete
```

```bash
# 添加执行权限
chmod +x /home/user/backup.sh

# 添加定时任务 (每天凌晨2点备份)
crontab -e
0 2 * * * /home/user/backup.sh
```

## 九、性能优化

### 1. MySQL 优化

编辑 `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```ini
[mysqld]
innodb_buffer_pool_size = 1G
max_connections = 200
query_cache_size = 64M
```

### 2. Node.js 优化

在 PM2 配置中使用集群模式:

```bash
pm2 start dist/server.js -i max --name "confession-backend"
```

### 3. 静态资源 CDN (可选)

将图片上传到阿里云 OSS、腾讯云 COS 等对象存储服务,提高访问速度。

## 十、故障排查

### 常见问题

1. **502 Bad Gateway**
   - 检查后端服务是否运行: `pm2 status`
   - 检查端口是否被占用: `netstat -tlnp | grep 3000`

2. **图片无法显示**
   - 检查上传目录权限: `ls -la /var/www/campus-confession/backend/uploads`
   - 检查 Nginx 配置中的 alias 路径

3. **数据库连接失败**
   - 检查 MySQL 服务状态: `sudo systemctl status mysql`
   - 验证数据库凭据: `mysql -u confession_user -p`

## 访问网站

完成以上步骤后,你可以通过以下方式访问:

- HTTP: `http://your-domain.com` 或 `http://your-server-ip`
- HTTPS: `https://your-domain.com`

🎉 恭喜!你的校园表白墙已经成功部署!
