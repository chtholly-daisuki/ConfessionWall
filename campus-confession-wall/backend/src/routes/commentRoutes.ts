import express from 'express';
import {
  createComment,
  getComments,
  deleteComment
} from '../controllers/commentController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// 需要认证的路由
router.post('/', authenticateToken, createComment);
router.get('/:confession_id', getComments);
router.delete('/:id', authenticateToken, deleteComment);

export default router;
