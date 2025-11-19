import cron from 'node-cron';
import pool from '../database/connection';
import { RowDataPacket } from 'mysql2';
import { calculateHotness } from '../utils/helpers';

/**
 * 定时发布表白
 * 每分钟检查一次是否有需要发布的定时表白
 */
export const scheduleConfessionPublishing = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      
      // 查找到期的定时表白
      const [confessions] = await pool.execute<RowDataPacket[]>(
        `SELECT id FROM confessions 
         WHERE status = 'scheduled' 
         AND scheduled_time <= ?`,
        [now]
      );

      if (confessions.length > 0) {
        const ids = confessions.map(c => c.id);
        
        // 批量更新状态为已发布
        await pool.execute(
          `UPDATE confessions 
           SET status = 'published', scheduled_time = NULL 
           WHERE id IN (${ids.join(',')})`,
          []
        );
        
        console.log(`✅ 发布了 ${confessions.length} 条定时表白`);
      }
    } catch (error) {
      console.error('定时发布表白错误:', error);
    }
  });
  
  console.log('⏰ 定时发布表白任务已启动');
};

/**
 * 定时更新热度分数
 * 每小时更新一次所有表白的热度分数
 */
export const scheduleHotnessUpdate = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      const [confessions] = await pool.execute<RowDataPacket[]>(
        'SELECT id, like_count, view_count FROM confessions WHERE status = "published"'
      );

      for (const confession of confessions) {
        const hotness = calculateHotness(
          confession.like_count,
          confession.view_count
        );
        
        await pool.execute(
          'UPDATE confessions SET hotness_score = ? WHERE id = ?',
          [hotness, confession.id]
        );
      }
      
      console.log(`✅ 更新了 ${confessions.length} 条表白的热度分数`);
    } catch (error) {
      console.error('更新热度分数错误:', error);
    }
  });
  
  console.log('⏰ 热度更新任务已启动');
};

/**
 * 启动所有定时任务
 */
export const startScheduledTasks = () => {
  scheduleConfessionPublishing();
  scheduleHotnessUpdate();
};
