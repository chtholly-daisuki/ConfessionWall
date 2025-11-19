import request from '@/utils/request'
import type { User } from '@/types'

// 注册
export const register = (data: {
  username: string
  nickname: string
  email: string
  password: string
}) => {
  return request.post('/auth/register', data)
}

// 登录
export const login = (data: { username: string; password: string }) => {
  return request.post('/auth/login', data)
}

// 获取当前用户信息
export const getCurrentUser = (): Promise<{ user: User }> => {
  return request.get('/auth/me')
}

// 更新用户信息
export const updateProfile = (data: Partial<User>) => {
  return request.put('/auth/profile', data)
}

// 修改密码
export const changePassword = (data: { oldPassword: string; newPassword: string }) => {
  return request.put('/auth/password', data)
}

// 上传头像
export const uploadAvatar = (file: File) => {
  const formData = new FormData()
  formData.append('avatar', file)
  return request.post('/auth/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
