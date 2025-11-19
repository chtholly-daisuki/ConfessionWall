import pool from './connection';
import fs from 'fs';
import path from 'path';

async function initDatabase() {
  try {
    const sqlFile = fs.readFileSync(
      path.join(__dirname, 'schema.sql'),
      'utf-8'
    );
    
    const statements = sqlFile
      .split(';')
      .filter(stmt => stmt.trim().length > 0);

    for (const statement of statements) {
      await pool.execute(statement);
    }

    console.log('✅ 数据库初始化成功');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
}

initDatabase()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
