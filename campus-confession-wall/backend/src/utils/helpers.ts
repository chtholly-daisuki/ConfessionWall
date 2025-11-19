import crypto from 'crypto';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

/**
 * 计算文件的MD5哈希值
 */
export const calculateFileHash = (filePath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('md5');
    const stream = fs.createReadStream(filePath);

    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
};

/**
 * 优化图片 (压缩)
 */
export const optimizeImage = async (
  inputPath: string,
  outputPath: string
): Promise<void> => {
  await sharp(inputPath)
    .resize(1920, 1920, {
      fit: 'inside',
      withoutEnlargement: true
    })
    .jpeg({ quality: 85 })
    .toFile(outputPath);
};

/**
 * 生成JWT令牌
 */

import jwt, { SignOptions } from 'jsonwebtoken';

/**
 * 生成JWT令牌
 */
export const generateToken = (payload: any): string => {
  const secret = process.env.JWT_SECRET as string;
  // StringValue 类型要求必须是合法的时间字符串或 number
  let expiresIn: import('ms').StringValue | number = '7d';
  if (process.env.JWT_EXPIRES_IN) {
    expiresIn = process.env.JWT_EXPIRES_IN as import('ms').StringValue;
  }
  const options: SignOptions = {
    expiresIn
  };
  return jwt.sign(payload, secret, options);
};

/**
 * 计算热度分数
 */
export const calculateHotness = (likeCount: number, viewCount: number): number => {
  return likeCount * 3 + viewCount * 2;
};

/**
 * 安全删除文件
 */
export const safeDeleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('删除文件失败:', error);
  }
};
