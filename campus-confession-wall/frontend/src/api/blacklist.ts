import request from '@/utils/request'

// 拉黑用户
export const blockUser = (blocked_user_id: number) => {
  return request.post('/blacklist/block', { blocked_user_id })
}

// 取消拉黑
export const unblockUser = (blocked_user_id: number) => {
  return request.post('/blacklist/unblock', { blocked_user_id })
}

// 获取拉黑列表
export const getBlockedUsers = () => {
  return request.get('/blacklist')
}
