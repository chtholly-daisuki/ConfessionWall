<template>
  <div class="max-w-4xl mx-auto">
    <div class="glass rounded-3xl p-8 fade-in">
      <h2 class="text-3xl font-bold mb-8 gradient-text">发布表白 💕</h2>
      
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="表白内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="8"
            placeholder="写下你的表白..."
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="上传图片 (最多9张)">
          <el-upload
            v-model:file-list="fileList"
            :auto-upload="false"
            :limit="9"
            list-type="picture-card"
            accept="image/*"
            :on-exceed="handleExceed"
            :on-remove="handleRemove"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <el-form-item label="匿名发布">
            <el-switch v-model="form.is_anonymous" />
            <span class="ml-2 text-sm text-gray-500">开启后将隐藏你的身份</span>
          </el-form-item>
          
          <el-form-item label="公开可见">
            <el-switch v-model="form.is_public" />
            <span class="ml-2 text-sm text-gray-500">关闭后仅自己可见</span>
          </el-form-item>
        </div>
        
        <el-form-item label="定时发布 (可选)">
          <el-date-picker
            v-model="form.scheduled_time"
            type="datetime"
            placeholder="选择发布时间"
            :disabled-date="disabledDate"
            :disabled-hours="disabledHours"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <div class="flex space-x-4">
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleSubmit"
            class="flex-1"
          >
            <el-icon class="mr-2"><Promotion /></el-icon>
            {{ form.scheduled_time ? '定时发布' : '立即发布' }}
          </el-button>
          
          <el-button size="large" @click="$router.back()">取消</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createConfession } from '@/api/confession'
import type { UploadProps, UploadUserFile } from 'element-plus'

const router = useRouter()
const formRef = ref()
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])

const form = reactive({
  content: '',
  is_anonymous: false,
  is_public: true,
  scheduled_time: ''
})

const rules = {
  content: [
    { required: true, message: '请输入表白内容', trigger: 'blur' },
    { min: 10, message: '表白内容至少10个字符', trigger: 'blur' }
  ]
}

const handleExceed = () => {
  ElMessage.warning('最多只能上传9张图片')
}

const handleRemove: UploadProps['onRemove'] = (file, uploadFiles) => {
  console.log('移除图片:', file, uploadFiles)
}

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

const disabledHours = () => {
  const hours: number[] = []
  const now = new Date()
  const currentHour = now.getHours()
  
  for (let i = 0; i < currentHour; i++) {
    hours.push(i)
  }
  
  return hours
}

const handleSubmit = async () => {
  await formRef.value.validate()
  
  loading.value = true
  try {
    const images = fileList.value.map(file => file.raw as File).filter(Boolean)
    
    await createConfession({
      ...form,
      images
    })
    
    ElMessage.success(form.scheduled_time ? '定时表白设置成功' : '表白发布成功')
    router.push('/my-confessions')
  } catch (error) {
    console.error('发布失败:', error)
  } finally {
    loading.value = false
  }
}
</script>
