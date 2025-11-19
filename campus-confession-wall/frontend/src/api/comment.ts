import request from '@/utils/request'
import type { Comment } from '@/types'

// 获取评论列表
export const getComments = (
  confessionId: number,
  params?: { page?: number; limit?: number }
): Promise<{ comments: Comment[] }> => {
  return request.get(`/comments/${confessionId}`, { params })
}

// 创建评论
export const createComment = (data: {
  confession_id: number
  content: string
  parent_id?: number
}) => {
  return request.post('/comments', data)
}

// 删除评论
export const deleteComment = (id: number) => {
  return request.delete(`/comments/${id}`)
}
