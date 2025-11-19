import { Response } from 'express';
import { AuthRequest } from '../types/express';
import pool from '../database/connection';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// 拉黑用户
export const blockUser = async (req: AuthRequest, res: Response) => {
  try {
    const { blocked_user_id } = req.body;
    const userId = req.user!.id;

    if (userId === blocked_user_id) {
      return res.status(400).json({ error: '不能拉黑自己' });
    }

    // 检查是否已拉黑
    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT id FROM blacklist WHERE user_id = ? AND blocked_user_id = ?',
      [userId, blocked_user_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: '已经拉黑该用户' });
    }

    // 添加拉黑
    await pool.execute(
      'INSERT INTO blacklist (user_id, blocked_user_id) VALUES (?, ?)',
      [userId, blocked_user_id]
    );

    res.json({ message: '拉黑成功' });
  } catch (error) {
    console.error('拉黑用户错误:', error);
    res.status(500).json({ error: '拉黑失败' });
  }
};

// 取消拉黑
export const unblockUser = async (req: AuthRequest, res: Response) => {
  try {
    const { blocked_user_id } = req.body;
    const userId = req.user!.id;

    await pool.execute(
      'DELETE FROM blacklist WHERE user_id = ? AND blocked_user_id = ?',
      [userId, blocked_user_id]
    );

    res.json({ message: '取消拉黑成功' });
  } catch (error) {
    console.error('取消拉黑错误:', error);
    res.status(500).json({ error: '取消拉黑失败' });
  }
};

// 获取拉黑列表
export const getBlockedUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const [blocked] = await pool.execute<RowDataPacket[]>(
      `SELECT 
        b.id, b.created_at,
        u.id as user_id, u.username, u.nickname, u.avatar
      FROM blacklist b
      LEFT JOIN users u ON b.blocked_user_id = u.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC`,
      [userId]
    );

    res.json({ blocked_users: blocked });
  } catch (error) {
    console.error('获取拉黑列表错误:', error);
    res.status(500).json({ error: '获取拉黑列表失败' });
  }
};
