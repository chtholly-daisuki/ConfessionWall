<template>
  <div class="max-w-4xl mx-auto">
    <el-button @click="$router.back()" class="mb-4">
      <el-icon><ArrowLeft /></el-icon> 返回
    </el-button>
    
    <div v-loading="loading" class="glass rounded-3xl p-8 fade-in">
      <template v-if="confession">
        <!-- 作者信息 -->
        <div class="flex items-center space-x-4 mb-6">
          <el-avatar :src="confession.avatar" :size="60">
            {{ confession.nickname?.charAt(0) }}
          </el-avatar>
          <div>
            <h3 class="text-xl font-semibold">{{ confession.nickname }}</h3>
            <p class="text-gray-500">{{ formatTime(confession.created_at) }}</p>
          </div>
        </div>
        
        <!-- 内容 -->
        <div class="mb-6">
          <p class="text-lg leading-relaxed whitespace-pre-wrap">{{ confession.content }}</p>
        </div>
        
        <!-- 图片 -->
        <div v-if="confession.images" class="grid grid-cols-3 gap-4 mb-6">
          <el-image
            v-for="(img, idx) in confession.images.split(',')"
            :key="idx"
            :src="img"
            :preview-src-list="confession.images.split(',')"
            fit="cover"
            class="w-full h-48 rounded-lg"
          />
        </div>
        
        <!-- 互动按钮 -->
        <div class="flex items-center space-x-6 py-4 border-y border-gray-200">
          <button @click="handleLike" class="flex items-center space-x-2 hover:text-red-500 transition">
            <el-icon :size="20"><Star /></el-icon>
            <span>{{ confession.like_count }}</span>
          </button>
          <div class="flex items-center space-x-2">
            <el-icon :size="20"><View /></el-icon>
            <span>{{ confession.view_count }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <el-icon :size="20"><ChatDotRound /></el-icon>
            <span>{{ confession.comment_count }}</span>
          </div>
        </div>
        
        <!-- 评论区 -->
        <div class="mt-8">
          <h3 class="text-xl font-bold mb-4">评论 ({{ comments.length }})</h3>
          
          <!-- 发表评论 -->
          <div v-if="userStore.isLoggedIn()" class="mb-6">
            <el-input
              v-model="commentContent"
              type="textarea"
              :rows="3"
              placeholder="写下你的评论..."
            />
            <el-button
              type="primary"
              class="mt-2"
              :loading="commentLoading"
              @click="handleComment"
            >
              发表评论
            </el-button>
          </div>
          
          <!-- 评论列表 -->
          <div class="space-y-4">
            <div
              v-for="comment in comments"
              :key="comment.id"
              class="p-4 bg-gray-50 rounded-lg"
            >
              <div class="flex items-start space-x-3">
                <el-avatar :src="comment.avatar" :size="40">
                  {{ comment.nickname?.charAt(0) }}
                </el-avatar>
                <div class="flex-1">
                  <div class="font-semibold">{{ comment.nickname }}</div>
                  <p class="text-gray-700 mt-1">{{ comment.content }}</p>
                  <div class="text-sm text-gray-500 mt-2">
                    {{ formatTime(comment.created_at) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getConfessionById, likeConfession } from '@/api/confession'
import { getComments, createComment } from '@/api/comment'
import { useUserStore } from '@/stores/user'
import type { Confession, Comment } from '@/types'
import dayjs from 'dayjs'

const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const commentLoading = ref(false)
const confession = ref<Confession | null>(null)
const comments = ref<Comment[]>([])
const commentContent = ref('')

const loadConfession = async () => {
  loading.value = true
  try {
    const id = parseInt(route.params.id as string)
    const { confession: data } = await getConfessionById(id)
    confession.value = data
  } catch (error) {
    console.error('加载表白失败:', error)
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  try {
    const id = parseInt(route.params.id as string)
    const { comments: data } = await getComments(id)
    comments.value = data
  } catch (error) {
    console.error('加载评论失败:', error)
  }
}

const handleLike = async () => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }
  
  try {
    await likeConfession(confession.value!.id)
    await loadConfession()
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const handleComment = async () => {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  
  commentLoading.value = true
  try {
    await createComment({
      confession_id: confession.value!.id,
      content: commentContent.value
    })
    
    commentContent.value = ''
    ElMessage.success('评论成功')
    await loadComments()
  } catch (error) {
    console.error('评论失败:', error)
  } finally {
    commentLoading.value = false
  }
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

onMounted(() => {
  loadConfession()
  loadComments()
})
</script>
