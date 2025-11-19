import request from '@/utils/request'
import type { Confession, CreateConfessionData } from '@/types'

// 获取表白列表
export const getConfessions = (params?: {
  page?: number
  limit?: number
  sort?: 'latest' | 'hot'
}): Promise<{ confessions: Confession[] }> => {
  return request.get('/confessions', { params })
}

// 获取热门表白
export const getHotConfessions = (limit = 10): Promise<{ confessions: Confession[] }> => {
  return request.get('/confessions/hot', { params: { limit } })
}

// 获取表白详情
export const getConfessionById = (id: number): Promise<{ confession: Confession }> => {
  return request.get(`/confessions/${id}`)
}

// 获取我的表白
export const getMyConfessions = (params?: {
  page?: number
  limit?: number
}): Promise<{ confessions: Confession[] }> => {
  return request.get('/confessions/my/list', { params })
}

// 创建表白
export const createConfession = (data: CreateConfessionData) => {
  const formData = new FormData()
  formData.append('content', data.content)
  formData.append('is_anonymous', data.is_anonymous.toString())
  formData.append('is_public', data.is_public.toString())
  
  if (data.scheduled_time) {
    formData.append('scheduled_time', data.scheduled_time)
  }
  
  if (data.images && data.images.length > 0) {
    data.images.forEach(image => {
      formData.append('images', image)
    })
  }
  
  return request.post('/confessions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 更新表白
export const updateConfession = (id: number, data: Partial<Confession>) => {
  return request.put(`/confessions/${id}`, data)
}

// 删除表白
export const deleteConfession = (id: number) => {
  return request.delete(`/confessions/${id}`)
}

// 点赞/取消点赞
export const likeConfession = (id: number) => {
  return request.post(`/confessions/${id}/like`)
}
