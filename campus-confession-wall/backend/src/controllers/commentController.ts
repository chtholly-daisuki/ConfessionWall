import { Response } from 'express';
import { AuthRequest } from '../types/express';
import pool from '../database/connection';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// 创建评论
export const createComment = async (req: AuthRequest, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { confession_id, content, parent_id } = req.body;
    const userId = req.user!.id;

    // 插入评论
    const [result] = await connection.execute<ResultSetHeader>(
      'INSERT INTO comments (confession_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
      [confession_id, userId, parent_id || null, content]
    );

    // 更新表白的评论数
    await connection.execute(
      'UPDATE confessions SET comment_count = comment_count + 1 WHERE id = ?',
      [confession_id]
    );

    await connection.commit();

    res.status(201).json({
      message: '评论成功',
      comment_id: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    console.error('创建评论错误:', error);
    res.status(500).json({ error: '评论失败' });
  } finally {
    connection.release();
  }
};

// 获取表白的评论列表
export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const { confession_id } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const [comments] = await pool.execute<RowDataPacket[]>(
      `SELECT 
        c.id, c.content, c.parent_id, c.created_at,
        u.id as user_id, u.username, u.nickname, u.avatar
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.confession_id = ?
      ORDER BY c.created_at ASC
      LIMIT ? OFFSET ?`,
      [confession_id, Number(limit), offset]
    );

    // 组织评论树结构
    const commentMap = new Map();
    const rootComments: any[] = [];

    comments.forEach((comment: any) => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    comments.forEach((comment: any) => {
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(commentMap.get(comment.id));
        }
      } else {
        rootComments.push(commentMap.get(comment.id));
      }
    });

    res.json({ comments: rootComments });
  } catch (error) {
    console.error('获取评论列表错误:', error);
    res.status(500).json({ error: '获取评论列表失败' });
  }
};

// 删除评论
export const deleteComment = async (req: AuthRequest, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const userId = req.user!.id;

    // 检查权限
    const [comments] = await connection.execute<RowDataPacket[]>(
      'SELECT user_id, confession_id FROM comments WHERE id = ?',
      [id]
    );

    if (comments.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: '评论不存在' });
    }

    if (comments[0].user_id !== userId) {
      await connection.rollback();
      return res.status(403).json({ error: '无权删除' });
    }

    const confessionId = comments[0].confession_id;

    // 删除评论
    await connection.execute('DELETE FROM comments WHERE id = ?', [id]);

    // 更新表白的评论数
    await connection.execute(
      'UPDATE confessions SET comment_count = comment_count - 1 WHERE id = ?',
      [confessionId]
    );

    await connection.commit();

    res.json({ message: '删除成功' });
  } catch (error) {
    await connection.rollback();
    console.error('删除评论错误:', error);
    res.status(500).json({ error: '删除评论失败' });
  } finally {
    connection.release();
  }
};
