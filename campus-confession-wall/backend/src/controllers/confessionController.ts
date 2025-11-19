import { Response } from 'express';
import { AuthRequest } from '../types/express';
import pool from '../database/connection';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { calculateFileHash, calculateHotness } from '../utils/helpers';
import fs from 'fs';

// 创建表白
export const createConfession = async (req: AuthRequest, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { content, is_anonymous, is_public, scheduled_time } = req.body;
    const userId = req.user!.id;
    
    // 确保布尔值转换为数字 (0 �?1)
    const isAnonymous = is_anonymous === true || is_anonymous === 'true' || is_anonymous === 1 ? 1 : 0;
    const isPublic = is_public === false || is_public === 'false' || is_public === 0 ? 0 : 1;
    
    let status = 'published';
    let scheduledTime = null;
    if (scheduled_time) {
      status = 'scheduled';
      scheduledTime = new Date(scheduled_time);
    }

    const [result] = await connection.query<ResultSetHeader>(
      `INSERT INTO confessions (user_id, content, is_anonymous, is_public, status, scheduled_time) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, content, isAnonymous, isPublic, status, scheduledTime]
    );
    const confessionId = result.insertId;

    // 处理图片上传
    const files = (req as any).files as Array<any> | undefined;
    if (files && Array.isArray(files)) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const hash = await calculateFileHash(file.path);
        
        const [existingImages] = await connection.query<RowDataPacket[]>(
          'SELECT id FROM images WHERE hash = ?',
          [hash]
        );
        
        let imageId: number;
        if (existingImages.length > 0) {
          imageId = existingImages[0].id;
          fs.unlinkSync(file.path);
        } else {
          const [imageResult] = await connection.query<ResultSetHeader>(
            'INSERT INTO images (hash, filename, filepath, mimetype, size) VALUES (?, ?, ?, ?, ?)',
            [hash, file.filename, file.path, file.mimetype, file.size]
          );
          imageId = imageResult.insertId;
        }
        
        await connection.query(
          'INSERT INTO confession_images (confession_id, image_id, sort_order) VALUES (?, ?, ?)',
          [confessionId, imageId, i]
        );
      }
    }

    await connection.commit();
    res.status(201).json({ message: '表白创建成功', confession_id: confessionId });
  } catch (error) {
    await connection.rollback();
    console.error('创建表白错误:', error);
    res.status(500).json({ error: '创建表白失败' });
  } finally {
    connection.release();
  }
};

// 获取表白列表 (社区)
export const getConfessions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    // 确保参数类型正确
    let page = parseInt(String(req.query.page || '1'), 10);
    let limit = parseInt(String(req.query.limit || '20'), 10);
    
    // 严格验证并设置默认�?
    if (isNaN(page) || page < 1 || !isFinite(page)) page = 1;
    if (isNaN(limit) || limit < 1 || !isFinite(limit)) limit = 20;
    
    const sort = req.query.sort || 'latest';
    const offset = (page - 1) * limit;

    let blockedUserIds: number[] = [];
    if (userId) {
      const [blocked] = await pool.query<RowDataPacket[]>(
        'SELECT blocked_user_id FROM blacklist WHERE user_id = ?',
        [userId]
      );
      blockedUserIds = blocked.map(b => b.blocked_user_id);
    }

    let orderBy = 'c.created_at DESC';
    if (sort === 'hot') {
      orderBy = 'c.hotness_score DESC, c.created_at DESC';
    }

    // 使用参数化查询而非字符串拼�?
    const blockedCondition = blockedUserIds.length > 0
      ? `AND c.user_id NOT IN (${blockedUserIds.map(() => '?').join(',')})`
      : '';

    const query = `SELECT c.id, c.content, c.is_anonymous, c.view_count, c.like_count, c.comment_count, c.hotness_score, c.created_at, u.id as user_id, u.username, u.nickname, u.avatar, GROUP_CONCAT(i.filepath ORDER BY ci.sort_order) as images FROM confessions c LEFT JOIN users u ON c.user_id = u.id LEFT JOIN confession_images ci ON c.id = ci.confession_id LEFT JOIN images i ON ci.image_id = i.id WHERE c.status = 'published' AND c.is_public = true ${blockedCondition} GROUP BY c.id ORDER BY ${orderBy} LIMIT ? OFFSET ?`;

    // 构建参数数组,确保类型正确 - 使用 Math.floor 确保是整�?
    const params: number[] = [...blockedUserIds, Math.floor(limit), Math.floor(offset)];

    // 尝试使用 query 而不�?execute
    const [confessions] = await pool.query<RowDataPacket[]>(
      query,
      params
    );

    const processedConfessions = confessions.map((c: any) => {
      if (c.is_anonymous) {
        return {
          ...c,
          user_id: null,
          username: '匿名用户',
          nickname: '匿名用户',
          avatar: null
        };
      }
      return c;
    });

    res.json({ confessions: processedConfessions });
  } catch (error) {
    console.error('获取表白列表错误:', error);
    res.status(500).json({ error: '获取表白列表失败' });
  }
};

// 获取单个表白详情
export const getConfessionById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const [confessions] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, u.username, u.nickname, u.avatar, GROUP_CONCAT(i.filepath ORDER BY ci.sort_order) as images FROM confessions c LEFT JOIN users u ON c.user_id = u.id LEFT JOIN confession_images ci ON c.id = ci.confession_id LEFT JOIN images i ON ci.image_id = i.id WHERE c.id = ? GROUP BY c.id`,
      [id]
    );

    if (confessions.length === 0) {
      return res.status(404).json({ error: '表白不存在' });
    }

    const confession = confessions[0];

    if (!confession.is_public && confession.user_id !== userId) {
      return res.status(403).json({ error: '无权访问' });
    }

    if (userId && confession.user_id !== userId) {
      await pool.query(
        'INSERT INTO views (confession_id, user_id) VALUES (?, ?)',
        [id, userId]
      );
      
      await pool.query(
        'UPDATE confessions SET view_count = view_count + 1 WHERE id = ?',
        [id]
      );
      
      const newViewCount = confession.view_count + 1;
      const hotness = calculateHotness(confession.like_count, newViewCount);
      
      await pool.query(
        'UPDATE confessions SET hotness_score = ? WHERE id = ?',
        [hotness, id]
      );
    }

    if (confession.is_anonymous && confession.user_id !== userId) {
      confession.username = '匿名用户';
      confession.nickname = '匿名用户';
      confession.avatar = null;
    }

    res.json({ confession });
  } catch (error) {
    console.error('获取表白详情错误:', error);
    res.status(500).json({ error: '获取表白详情失败' });
  }
};

// 获取我的表白
export const getMyConfessions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    let page = parseInt(String(req.query.page || '1'), 10);
    let limit = parseInt(String(req.query.limit || '20'), 10);
    
    // 严格验证并设置默认�?
    if (isNaN(page) || page < 1 || !isFinite(page)) page = 1;
    if (isNaN(limit) || limit < 1 || !isFinite(limit)) limit = 20;
    
    const offset = (page - 1) * limit;

    const query = `SELECT c.*, GROUP_CONCAT(i.filepath ORDER BY ci.sort_order) as images FROM confessions c LEFT JOIN confession_images ci ON c.id = ci.confession_id LEFT JOIN images i ON ci.image_id = i.id WHERE c.user_id = ? GROUP BY c.id ORDER BY c.created_at DESC LIMIT ? OFFSET ?`;

    const [confessions] = await pool.query<RowDataPacket[]>(
      query,
      [userId, Math.floor(limit), Math.floor(offset)]
    );

    res.json({ confessions });
  } catch (error) {
    console.error('获取我的表白错误:', error);
    res.status(500).json({ error: '获取我的表白失败' });
  }
};

// 更新表白
export const updateConfession = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const { content, is_anonymous, is_public } = req.body;

    const [confessions] = await pool.query<RowDataPacket[]>(
      'SELECT user_id FROM confessions WHERE id = ?',
      [id]
    );

    if (confessions.length === 0) {
      return res.status(404).json({ error: '表白不存在' });
    }

    if (confessions[0].user_id !== userId) {
      return res.status(403).json({ error: '无权修改' });
    }

    // 确保布尔值转换为数字 (0 或 1)
    const isAnonymous = is_anonymous === true || is_anonymous === 'true' || is_anonymous === 1 ? 1 : 0;
    const isPublic = is_public === false || is_public === 'false' || is_public === 0 ? 0 : 1;

    await pool.query(
      'UPDATE confessions SET content = ?, is_anonymous = ?, is_public = ? WHERE id = ?',
      [content, isAnonymous, isPublic, id]
    );

    res.json({ message: '更新成功' });
  } catch (error) {
    console.error('更新表白错误:', error);
    res.status(500).json({ error: '更新表白失败' });
  }
};

// 删除表白
export const deleteConfession = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const [confessions] = await pool.query<RowDataPacket[]>(
      'SELECT user_id FROM confessions WHERE id = ?',
      [id]
    );

    if (confessions.length === 0) {
      return res.status(404).json({ error: '表白不存在' });
    }

    if (confessions[0].user_id !== userId) {
      return res.status(403).json({ error: '无权删除' });
    }

    await pool.query('DELETE FROM confessions WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除表白错误:', error);
    res.status(500).json({ error: '删除表白失败' });
  }
};

// 点赞表白
export const likeConfession = async (req: AuthRequest, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const userId = req.user!.id;

    const [existing] = await connection.query<RowDataPacket[]>(
      'SELECT id FROM likes WHERE confession_id = ? AND user_id = ?',
      [id, userId]
    );

    if (existing.length > 0) {
      await connection.query(
        'DELETE FROM likes WHERE confession_id = ? AND user_id = ?',
        [id, userId]
      );
      
      await connection.query(
        'UPDATE confessions SET like_count = like_count - 1 WHERE id = ?',
        [id]
      );
    } else {
      await connection.query(
        'INSERT INTO likes (confession_id, user_id) VALUES (?, ?)',
        [id, userId]
      );
      
      await connection.query(
        'UPDATE confessions SET like_count = like_count + 1 WHERE id = ?',
        [id]
      );
    }

    const [confession] = await connection.query<RowDataPacket[]>(
      'SELECT like_count, view_count FROM confessions WHERE id = ?',
      [id]
    );

    if (confession.length > 0) {
      const hotness = calculateHotness(
        confession[0].like_count,
        confession[0].view_count
      );
      
      await connection.query(
        'UPDATE confessions SET hotness_score = ? WHERE id = ?',
        [hotness, id]
      );
    }

    await connection.commit();

    res.json({ message: existing.length > 0 ? '取消点赞成功' : '点赞成功' });
  } catch (error) {
    await connection.rollback();
    console.error('点赞操作错误:', error);
    res.status(500).json({ error: '操作失败' });
  } finally {
    connection.release();
  }
};

// 获取热门表白
export const getHotConfessions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    // 确保参数类型正确
    let limit = parseInt(String(req.query.limit || '10'), 10);
    
    // 严格验证并设置默认�?
    if (isNaN(limit) || limit < 1 || !isFinite(limit)) limit = 10;

    let blockedUserIds: number[] = [];
    if (userId) {
      const [blocked] = await pool.query<RowDataPacket[]>(
        'SELECT blocked_user_id FROM blacklist WHERE user_id = ?',
        [userId]
      );
      blockedUserIds = blocked.map(b => b.blocked_user_id);
    }

    // 使用参数化查询而非字符串拼�?
    const blockedCondition = blockedUserIds.length > 0
      ? `AND c.user_id NOT IN (${blockedUserIds.map(() => '?').join(',')})`
      : '';

    const query = `SELECT c.id, c.content, c.is_anonymous, c.view_count, c.like_count, c.comment_count, c.hotness_score, c.created_at, u.username, u.nickname, u.avatar FROM confessions c LEFT JOIN users u ON c.user_id = u.id WHERE c.status = 'published' AND c.is_public = true ${blockedCondition} ORDER BY c.hotness_score DESC, c.created_at DESC LIMIT ?`;

    // 构建参数数组,确保类型正确 - 使用 Math.floor 确保是整�?
    const params: number[] = [...blockedUserIds, Math.floor(limit)];

    // 尝试使用 query 而不�?execute
    const [confessions] = await pool.query<RowDataPacket[]>(
      query,
      params
    );

    const processedConfessions = confessions.map(c => {
      if (c.is_anonymous) {
        return {
          ...c,
          username: '匿名用户',
          nickname: '匿名用户',
          avatar: null
        };
      }
      return c;
    });

    res.json({ confessions: processedConfessions });
  } catch (error) {
    console.error('获取热门表白错误:', error);
    res.status(500).json({ error: '获取热门表白失败' });
  }
};


