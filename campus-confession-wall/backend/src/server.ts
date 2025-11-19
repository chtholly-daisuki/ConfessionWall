import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// 导入路由
import authRoutes from './routes/authRoutes';
import confessionRoutes from './routes/confessionRoutes';
import commentRoutes from './routes/commentRoutes';
import blacklistRoutes from './routes/blacklistRoutes';

// 导入定时任务
import { startScheduledTasks } from './services/scheduler';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务 - 提供上传的图片
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/confessions', confessionRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/blacklist', blacklistRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务器运行正常' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('服务器错误:', err);
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📁 上传目录: ${path.join(__dirname, '../uploads')}`);
  
  // 启动定时任务
  startScheduledTasks();
});

export default app;
