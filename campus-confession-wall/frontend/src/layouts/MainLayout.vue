<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 flex flex-col">
    <!-- 顶部导航栏 -->
    <header class="glass sticky top-0 z-50 border-b border-gray-200">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <router-link to="/" class="text-2xl font-bold gradient-text">
              💕 校园表白墙
            </router-link>
          </div>
          
          <nav class="flex items-center space-x-6">
            <router-link to="/" class="nav-link">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </router-link>
            
            <router-link v-if="userStore.isLoggedIn()" to="/create" class="nav-link">
              <el-icon><Edit /></el-icon>
              <span>发表白</span>
            </router-link>
            
            <router-link v-if="userStore.isLoggedIn()" to="/my-confessions" class="nav-link">
              <el-icon><Document /></el-icon>
              <span>我的表白</span>
            </router-link>
            
            <template v-if="userStore.isLoggedIn()">
              <el-dropdown>
                <div class="flex items-center space-x-2 cursor-pointer">
                  <el-avatar :src="userStore.user?.avatar" :size="32">
                    {{ userStore.user?.nickname?.charAt(0) }}
                  </el-avatar>
                  <span>{{ userStore.user?.nickname }}</span>
                </div>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="$router.push('/profile')">
                      <el-icon><User /></el-icon>
                      个人中心
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="handleLogout">
                      <el-icon><SwitchButton /></el-icon>
                      退出登录
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
            
            <template v-else>
              <router-link to="/login" class="btn-primary">登录</router-link>
              <router-link to="/register" class="btn-secondary">注册</router-link>
            </template>
          </nav>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区 -->
    <main class="container mx-auto px-4 py-8 flex-grow">
      <router-view />
    </main>
    
    <!-- 页脚 -->
    <footer class="glass border-t border-gray-200 mt-auto">
      <div class="container mx-auto px-4 py-6 text-center text-gray-600">
        <p>校园表白墙 © 2025 - 让爱大声说出来 💕</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('退出成功')
  router.push('/login')
}
</script>

<style scoped>
.nav-link {
  @apply flex items-center space-x-1 text-gray-700 hover:text-primary transition-colors;
}

.btn-primary {
  @apply px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full 
         hover:shadow-lg transition-all duration-300 transform hover:scale-105;
}

.btn-secondary {
  @apply px-6 py-2 border-2 border-purple-500 text-purple-500 rounded-full 
         hover:bg-purple-500 hover:text-white transition-all duration-300;
}
</style>
