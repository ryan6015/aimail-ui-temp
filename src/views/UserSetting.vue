<template>
  <div class="user-setting-container">
    <h2 class="page-title">个人设置</h2>

    <div class="form-wrapper">
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="setting-form">
        <el-form-item label="用户名">
          <el-input v-model="form.username" disabled class="custom-input disabled-input" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入你要重置的新密码"
            show-password
            class="custom-input"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" class="custom-input">
          </el-input>
        </el-form-item>

        <el-form-item class="form-actions">
          <el-button
            type="primary"
            @click="handleSave"
            :loading="saving"
            class="action-btn save-btn"
            >保存</el-button
          >
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { apiUpdateUserInfo } from '@/apis/user.js'
import md5 from 'md5'

const formRef = ref(null)
const saving = ref(false)

const form = reactive({
  username: '',
  password: '',
  phone: '',
  phonePrefix: '+86',
})

const rules = reactive({
  phone: [
    { required: false, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' },
  ],
  password: [
    { required: false, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 50, message: '长度在 6 到 50 个字符', trigger: 'blur' },
  ],
})

onMounted(() => {
  form.username = localStorage.getItem('userName') || ''
})

const handleSave = () => {
  if (!formRef.value) return
  formRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        const userId = localStorage.getItem('userId')
        if (userId) {
          const payload = {
            userId: Number(userId),
            userName: form.username,
            userPwd: md5(form.password),
            userPhone: form.phone,
          }
          await apiUpdateUserInfo(payload)
          ElMessage.success('保存成功')
        } else {
          ElMessage.error('未能获取到用户 ID，无法保存')
        }
      } catch (e) {
        console.error('更新用户信息失败:', e)
        ElMessage.error('保存失败，请稍后重试')
      } finally {
        saving.value = false
      }
    }
  })
}
</script>

<style scoped>
.user-setting-container {
  padding: 10px 40px;
  background-color: #fff;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 30px;
  margin-top: 10px;
  width: 100%;
  max-width: 500px;
  text-align: left;
}

.form-wrapper {
  width: 100%;
  max-width: 500px;
}

.setting-form :deep(.el-form-item__label) {
  font-weight: bold;
  color: #333;
  text-align: left;
}

.custom-input {
  width: 100%;
}

.disabled-input :deep(.el-input__wrapper) {
  background-color: #f5f7fa;
  box-shadow: none !important;
}

.disabled-input :deep(.el-input__inner) {
  color: #c0c4cc;
  -webkit-text-fill-color: #c0c4cc;
}

.form-actions {
  margin-top: 30px;
  text-align: center;
}

.action-btn {
  width: 120px;
  border-radius: 4px;
}

.save-btn {
  background-color: #4f46e5;
  border-color: #4f46e5;
}
</style>
