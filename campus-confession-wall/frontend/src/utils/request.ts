import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      const message = error.response.data?.error || '请求失败'
      ElMessage.error(message)
      
      if (error.response.status === 401) {
        const userStore = useUserStore()
        userStore.logout()
      }
    } else {
      ElMessage.error('网络错误,请检查网络连接')
    }
    return Promise.reject(error)
  }
)

export default instance
