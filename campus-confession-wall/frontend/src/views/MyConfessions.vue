<template>
  <div class="max-w-6xl mx-auto">
    <div class="glass rounded-3xl p-8 fade-in">
      <h2 class="text-3xl font-bold mb-8 gradient-text">我的表白</h2>
      
      <div v-loading="loading" class="space-y-4">
        <div
          v-for="confession in confessions"
          :key="confession.id"
          class="bg-white rounded-xl p-6 card-hover"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center space-x-2 mb-2">
                <el-tag v-if="confession.status === 'scheduled'" type="warning">定时发布</el-tag>
                <el-tag v-if="confession.is_anonymous">匿名</el-tag>
                <el-tag v-if="!confession.is_public" type="info">私密</el-tag>
              </div>
              
              <p class="text-gray-700 mb-4">{{ confession.content }}</p>
              
              <div class="flex items-center space-x-6 text-sm text-gray-500">
                <span>❤️ {{ confession.like_count }}</span>
                <span>👁️ {{ confession.view_count }}</span>
                <span>💬 {{ confession.comment_count }}</span>
                <span>{{ formatTime(confession.created_at) }}</span>
              </div>
            </div>
            
            <div class="flex items-center space-x-2">
              <el-button
                size="small"
                @click="$router.push(`/confession/${confession.id}`)"
              >
                查看
              </el-button>
              <el-button
                size="small"
                type="danger"
                @click="handleDelete(confession.id)"
              >
                删除
              </el-button>
            </div>
          </div>
        </div>
        
        <el-empty v-if="!loading && confessions.length === 0" description="还没有发布表白" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyConfessions, deleteConfession } from '@/api/confession'
import type { Confession } from '@/types'
import dayjs from 'dayjs'

const loading = ref(false)
const confessions = ref<Confession[]>([])

const loadConfessions = async () => {
  loading.value = true
  try {
    const { confessions: data } = await getMyConfessions()
    confessions.value = data
  } catch (error) {
    console.error('加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条表白吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteConfession(id)
    ElMessage.success('删除成功')
    await loadConfessions()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

onMounted(() => {
  loadConfessions()
})
</script>
