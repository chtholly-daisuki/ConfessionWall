<template>
  <div class="space-y-6">
    <!-- 顶部筛选和热榜 -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- 主要内容区 -->
      <div class="lg:col-span-3 space-y-6">
        <!-- 筛选器 -->
        <div class="glass rounded-2xl p-6">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold gradient-text">表白广场</h2>
            <el-radio-group v-model="sortType" @change="loadConfessions">
              <el-radio-button label="latest">最新</el-radio-button>
              <el-radio-button label="hot">最热</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        
        <!-- 表白列表 -->
        <div v-loading="loading" class="space-y-4">
          <div
            v-for="confession in confessions"
            :key="confession.id"
            class="glass rounded-2xl p-6 card-hover fade-in cursor-pointer"
            @click="goToDetail(confession.id)"
          >
            <div class="flex items-start space-x-4">
              <el-avatar :src="confession.avatar" :size="50">
                {{ confession.nickname?.charAt(0) }}
              </el-avatar>
              
              <div class="flex-1">
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <span class="font-semibold text-lg">{{ confession.nickname }}</span>
                    <span v-if="confession.is_anonymous" class="ml-2 text-xs bg-gray-200 px-2 py-1 rounded">
                      匿名
                    </span>
                  </div>
                  <span class="text-sm text-gray-500">
                    {{ formatTime(confession.created_at) }}
                  </span>
                </div>
                
                <p class="text-gray-700 mb-4 line-clamp-3">{{ confession.content }}</p>
                
                <!-- 图片预览 -->
                <div v-if="confession.images" class="grid grid-cols-3 gap-2 mb-4">
                  <img
                    v-for="(img, idx) in confession.images.split(',')"
                    :key="idx"
                    :src="img"
                    class="w-full h-24 object-cover rounded-lg"
                    @click.stop
                  />
                </div>
                
                <!-- 互动数据 -->
                <div class="flex items-center space-x-6 text-gray-500">
                  <div class="flex items-center space-x-1">
                    <el-icon><View /></el-icon>
                    <span>{{ confession.view_count }}</span>
                  </div>
                  <div class="flex items-center space-x-1">
                    <el-icon><Star /></el-icon>
                    <span>{{ confession.like_count }}</span>
                  </div>
                  <div class="flex items-center space-x-1">
                    <el-icon><ChatDotRound /></el-icon>
                    <span>{{ confession.comment_count }}</span>
                  </div>
                  <div v-if="sortType === 'hot'" class="flex items-center space-x-1 text-orange-500">
                    <el-icon><TrendCharts /></el-icon>
                    <span>{{ confession.hotness_score }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 空状态 -->
          <el-empty v-if="!loading && confessions.length === 0" description="暂无表白" />
          
          <!-- 加载更多 -->
          <div v-if="hasMore" class="text-center">
            <el-button @click="loadMore" :loading="loading">加载更多</el-button>
          </div>
        </div>
      </div>
      
      <!-- 侧边栏 - 热榜 -->
      <div class="space-y-6">
        <div class="glass rounded-2xl p-6 sticky top-24">
          <h3 class="text-xl font-bold mb-4 gradient-text">🔥 热度榜单</h3>
          <div class="space-y-3">
            <div
              v-for="(hot, index) in hotConfessions"
              :key="hot.id"
              class="p-3 bg-white rounded-lg hover:shadow-md transition-all cursor-pointer"
              @click="goToDetail(hot.id)"
            >
              <div class="flex items-center space-x-2 mb-2">
                <span
                  class="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold"
                  :class="index < 3 ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' : 'bg-gray-200'"
                >
                  {{ index + 1 }}
                </span>
                <span class="text-sm font-semibold truncate">{{ hot.nickname }}</span>
              </div>
              <p class="text-xs text-gray-600 line-clamp-2">{{ hot.content }}</p>
              <div class="mt-2 flex items-center space-x-3 text-xs text-gray-500">
                <span>❤️ {{ hot.like_count }}</span>
                <span>👁️ {{ hot.view_count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getConfessions, getHotConfessions } from '@/api/confession'
import type { Confession } from '@/types'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.locale('zh-cn')
dayjs.extend(relativeTime)

const router = useRouter()

const sortType = ref<'latest' | 'hot'>('latest')
const confessions = ref<Confession[]>([])
const hotConfessions = ref<Confession[]>([])
const loading = ref(false)
const page = ref(1)
const hasMore = ref(true)

const loadConfessions = async (reset = true) => {
  if (reset) {
    page.value = 1
    confessions.value = []
  }
  
  loading.value = true
  try {
    const { confessions: data } = await getConfessions({
      page: page.value,
      limit: 20,
      sort: sortType.value
    })
    
    if (reset) {
      confessions.value = data
    } else {
      confessions.value.push(...data)
    }
    
    hasMore.value = data.length === 20
  } catch (error) {
    console.error('加载表白列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadHotConfessions = async () => {
  try {
    const { confessions: data } = await getHotConfessions(10)
    hotConfessions.value = data
  } catch (error) {
    console.error('加载热榜失败:', error)
  }
}

const loadMore = () => {
  page.value++
  loadConfessions(false)
}

const goToDetail = (id: number) => {
  router.push(`/confession/${id}`)
}

const formatTime = (time: string) => {
  return dayjs(time).fromNow()
}

onMounted(() => {
  loadConfessions()
  loadHotConfessions()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
