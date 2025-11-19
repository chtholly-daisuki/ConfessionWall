<template>
  <div class="max-w-4xl mx-auto">
    <div class="glass rounded-3xl p-8 fade-in">
      <h2 class="text-3xl font-bold mb-8 gradient-text">个人资料</h2>
      
      <!-- 头像上传 -->
      <div class="flex items-center space-x-6 mb-8 pb-8 border-b">
        <el-avatar :src="userStore.user?.avatar" :size="100">
          {{ userStore.user?.nickname?.charAt(0) }}
        </el-avatar>
        <div>
          <h3 class="text-xl font-semibold mb-2">更换头像</h3>
          <el-upload
            :show-file-list="false"
            :before-upload="handleAvatarUpload"
            accept="image/*"
          >
            <el-button size="small">选择图片</el-button>
          </el-upload>
        </div>
      </div>
      
      <!-- 基本信息 -->
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" disabled />
        </el-form-item>
        
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        
        <el-form-item label="字体大小">
          <el-slider
            v-model="form.font_size"
            :min="12"
            :max="24"
            :step="2"
            show-stops
            @change="handleFontSizeChange"
          />
          <span class="ml-4">{{ form.font_size }}px</span>
        </el-form-item>
        
        <el-form-item label="主题色">
          <el-color-picker v-model="form.theme_color" @change="handleThemeColorChange" />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleUpdateProfile">
            保存修改
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 修改密码 -->
      <div class="mt-8 pt-8 border-t">
        <h3 class="text-xl font-semibold mb-4">修改密码</h3>
        <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="120px">
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="passwordForm.oldPassword" type="password" show-password />
          </el-form-item>
          
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="passwordForm.newPassword" type="password" show-password />
          </el-form-item>
          
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">
              修改密码
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { updateProfile, changePassword, uploadAvatar, getCurrentUser } from '@/api/auth'
import { useUserStore } from '@/stores/user'
import { useThemeStore } from '@/stores/theme'

const userStore = useUserStore()
const themeStore = useThemeStore()
const formRef = ref()
const passwordFormRef = ref()
const loading = ref(false)
const passwordLoading = ref(false)

const form = reactive({
  username: '',
  nickname: '',
  email: '',
  font_size: 16,
  theme_color: '#6366f1'
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const rules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

const validateConfirmPassword = (rule: any, value: any, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const loadUserData = async () => {
  try {
    const { user } = await getCurrentUser()
    Object.assign(form, user)
    userStore.setUser(user)
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

const handleAvatarUpload = async (file: File) => {
  try {
    const { avatar } = await uploadAvatar(file) as any
    ElMessage.success('头像上传成功')
    await loadUserData()
  } catch (error) {
    console.error('上传失败:', error)
  }
  return false
}

const handleFontSizeChange = (value: number) => {
  themeStore.setFontSize(value)
}

const handleThemeColorChange = (value: string) => {
  themeStore.setThemeColor(value)
}

const handleUpdateProfile = async () => {
  await formRef.value.validate()
  
  loading.value = true
  try {
    await updateProfile(form)
    ElMessage.success('更新成功')
    await loadUserData()
  } catch (error) {
    console.error('更新失败:', error)
  } finally {
    loading.value = false
  }
}

const handleChangePassword = async () => {
  await passwordFormRef.value.validate()
  
  passwordLoading.value = true
  try {
    await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    ElMessage.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error) {
    console.error('修改密码失败:', error)
  } finally {
    passwordLoading.value = false
  }
}

onMounted(() => {
  loadUserData()
})
</script>
