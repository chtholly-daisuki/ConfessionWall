import { Response } from 'express';
import { AuthRequest } from '../types/express';
import bcrypt from 'bcrypt';
import pool from '../database/connection';
import { generateToken } from '../utils/helpers';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// 用户注册
export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { username, nickname, email, password } = req.body;

    // 检查用户是否已存在
    const [existingUsers] = await pool.execute<RowDataPacket[]>(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: '用户名或邮箱已存在' });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 插入新用户
    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO users (username, nickname, email, password) VALUES (?, ?, ?, ?)',
      [username, nickname, email, hashedPassword]
    );

    const userId = result.insertId;

    // 生成令牌
    const token = generateToken({ id: userId, username, email });

    res.status(201).json({
      message: '注册成功',
      token,
      user: { id: userId, username, nickname, email }
    });
  } catch (error: any) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '注册失败' });
  }
};

// 用户登录
export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { username, password } = req.body;

    // 查找用户
    const [users] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username, username]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const user = users[0];

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 生成令牌
    const token = generateToken({
      id: user.id,
      username: user.username,
      email: user.email
    });

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        email: user.email,
        avatar: user.avatar,
        font_size: user.font_size,
        theme_color: user.theme_color
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
};

// 获取当前用户信息
export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const [users] = await pool.execute<RowDataPacket[]>(
      'SELECT id, username, nickname, email, avatar, font_size, theme_color, created_at FROM users WHERE id = ?',
      [req.user!.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
};

// 更新用户信息
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { nickname, email, font_size, theme_color } = req.body;
    const userId = req.user!.id;

    const updates: string[] = [];
    const values: any[] = [];

    if (nickname) {
      updates.push('nickname = ?');
      values.push(nickname);
    }
    if (email) {
      updates.push('email = ?');
      values.push(email);
    }
    if (font_size) {
      updates.push('font_size = ?');
      values.push(font_size);
    }
    if (theme_color) {
      updates.push('theme_color = ?');
      values.push(theme_color);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    values.push(userId);

    await pool.execute(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    res.json({ message: '更新成功' });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ error: '更新失败' });
  }
};

// 修改密码
export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user!.id;

    // 获取当前密码
    const [users] = await pool.execute<RowDataPacket[]>(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 验证旧密码
    const isValid = await bcrypt.compare(oldPassword, users[0].password);
    if (!isValid) {
      return res.status(401).json({ error: '原密码错误' });
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ error: '修改密码失败' });
  }
};

// 上传头像
export const uploadAvatar = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请选择图片' });
    }

    const avatarPath = `/uploads/${req.file.filename}`;

    await pool.execute(
      'UPDATE users SET avatar = ? WHERE id = ?',
      [avatarPath, req.user!.id]
    );

    res.json({ message: '头像上传成功', avatar: avatarPath });
  } catch (error) {
    console.error('上传头像错误:', error);
    res.status(500).json({ error: '上传头像失败' });
  }
};
