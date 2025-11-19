import express from 'express';
import {
  blockUser,
  unblockUser,
  getBlockedUsers
} from '../controllers/blacklistController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// 需要认证的路由
router.post('/block', authenticateToken, blockUser);
router.post('/unblock', authenticateToken, unblockUser);
router.get('/', authenticateToken, getBlockedUsers);

export default router;
