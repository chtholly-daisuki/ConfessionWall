<template>
  <div id="app" class="min-h-screen">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useUserStore } from '@/stores/user'
import { getCurrentUser } from '@/api/auth'

const themeStore = useThemeStore()
const userStore = useUserStore()

onMounted(async () => {
  // 初始化主题
  themeStore.initTheme()
  
  // 如果已登录,获取用户信息
  if (userStore.isLoggedIn()) {
    try {
      const { user } = await getCurrentUser()
      userStore.setUser(user)
      
      // 应用用户的主题设置
      if (user.font_size) {
        themeStore.setFontSize(user.font_size)
      }
      if (user.theme_color) {
        themeStore.setThemeColor(user.theme_color)
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }
})
</script>
