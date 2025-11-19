import express from 'express';
import {
  createConfession,
  getConfessions,
  getConfessionById,
  getMyConfessions,
  updateConfession,
  deleteConfession,
  likeConfession,
  getHotConfessions
} from '../controllers/confessionController';
import { authenticateToken } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// 公开路由
router.get('/', getConfessions);
router.get('/hot', getHotConfessions);
router.get('/:id', getConfessionById);

// 需要认证的路由
router.post('/', authenticateToken, upload.array('images', 9), createConfession);
router.get('/my/list', authenticateToken, getMyConfessions);
router.put('/:id', authenticateToken, updateConfession);
router.delete('/:id', authenticateToken, deleteConfession);
router.post('/:id/like', authenticateToken, likeConfession);

export default router;
