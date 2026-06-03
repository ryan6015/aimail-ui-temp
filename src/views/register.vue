<template>
  <div class="login-wrapper">
    <div class="login-container">
      <!-- 左侧插画区域 -->
      <div class="login-left">
        <div class="illustration-placeholder">
          <img :src="loginIllustration" alt="illustration" class="mock-img" />
        </div>
      </div>

      <!-- 右侧注册表单 -->
      <div class="login-right">
        <el-card class="login-card" shadow="never">
          <div class="card-header">
            <span>注册新账号</span>
          </div>

          <el-form
            ref="registerFormRef"
            autocomplete="off"
            :model="registerForm"
            :rules="registerRules"
            label-width="0"
            size="large"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                placeholder="用户名 (1-20位字母、数字、下划线)"
                clearable
              >
                <template #prefix>
                  <el-icon>
                    <User />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="密码 (6-20位，包含字母和数字)"
                show-password
              >
                <template #prefix>
                  <el-icon>
                    <Lock />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="确认密码"
                show-password
              >
                <template #prefix>
                  <el-icon>
                    <Lock />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="mobile">
              <el-input v-model="registerForm.mobile" placeholder="手机号" clearable>
                <template #prefix>
                  <el-icon>
                    <Cellphone />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <div class="form-options">
              <el-checkbox v-model="registerForm.agreement">
                阅读并同意
                <a href="#" class="agreement-link" @click.prevent="openProtocol('user_agreement')">
                  用户协议
                </a>
                和
                <a href="#" class="agreement-link" @click.prevent="openProtocol('privacy_policy')">
                  隐私政策
                </a>
              </el-checkbox>
            </div>

            <el-form-item>
              <el-button
                type="primary"
                class="login-btn"
                :loading="loading"
                @click="handleRegister"
              >
                注 册
              </el-button>
            </el-form-item>

            <div class="form-links">
              <span>已有账号？</span>
              <router-link to="/login">返回登录</router-link>
            </div>
          </el-form>
        </el-card>
      </div>
    </div>

    <!-- 协议弹框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="650px"
      center
      custom-class="agreement-dialog"
    >
      <div class="agreement-content" v-html="dialogContent"></div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">不同意</el-button>
          <el-button type="primary" @click="handleAgree">阅 读 并 同 意</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import md5 from 'md5'
import { User, Lock, Cellphone } from '@element-plus/icons-vue'
import loginIllustration from '@/utils/images/分组 2.png'
import { useRouter } from 'vue-router'
import { apiRegisterUser, apiAgreePrivacy, apiGetProtocolContent } from '@/apis/user.js'
import { ElMessage } from 'element-plus'

const router = useRouter()
const loading = ref(false)
const registerFormRef = ref(null)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const dialogContent = ref('')

const openProtocol = async (type) => {
  try {
    const res = await apiGetProtocolContent()
    if (res.code === 200) {
      if (type === 'user_agreement') {
        dialogTitle.value = '用户协议'
        dialogContent.value = res.data.user_agreement
      } else {
        dialogTitle.value = '隐私政策'
        dialogContent.value = res.data.privacy_policy
      }
      dialogVisible.value = true
    } else {
      ElMessage.error(res.msg || '获取协议失败')
    }
  } catch (error) {
    console.log(error)
    ElMessage.error('获取协议失败，请稍后重试')
  }
}

const handleAgree = () => {
  registerForm.agreement = true
  dialogVisible.value = false
}

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  mobile: '',
  agreement: false,
})

const validatePass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致!'))
  } else {
    callback()
  }
}

const registerRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]{1,20}$/, message: '1-20位字母、数字、下划线', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/,
      message: '6-20位，必须包含字母和数字，允许特殊字符',
      trigger: 'blur',
    },
  ],
  confirmPassword: [{ required: true, validator: validatePass2, trigger: 'blur' }],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
})

const handleRegister = () => {
  if (!registerForm.agreement) {
    ElMessage.warning('请阅读并同意用户服务协议与隐私政策')
    return
  }

  if (!registerFormRef.value) return
  registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 根据需求映射参数字段
        const registerParams = {
          userName: registerForm.username,
          userPwd: md5(registerForm.password),
          userPhone: registerForm.mobile,
        }

        console.log('正在调用 apiRegisterUser 接口，参数: ', registerParams)
        const registerRes = await apiRegisterUser(registerParams)
        console.log('注册接口响应: ', registerRes)

        const userId = registerRes?.userId ?? registerRes?.data?.userId
        if (!userId) {
          throw new Error('注册成功但未返回用户ID')
        }

        const agreeRes = await apiAgreePrivacy({ userId })
        console.log('同意隐私政策接口响应: ', agreeRes)

        ElMessage.success('注册成功')
        router.push('/login')
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error(error.message || '注册失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-wrapper {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #fff2f6 0%, #e2eafc 50%, #fbdff0 100%);
  position: relative;
  overflow: hidden;
}

.login-wrapper::before {
  content: '';
  position: absolute;
  top: -100px;
  left: -100px;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0) 70%);
  border-radius: 50%;
}

.login-container {
  display: flex;
  width: 1000px;
  height: 550px;
  background: transparent;
  border-radius: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
}

.login-left {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.illustration-placeholder {
  width: 100%;
  max-width: 450px;
  text-align: center;
}

.mock-img {
  width: 100%;
  object-fit: contain;
  opacity: 0.8;
}

.login-right {
  width: 420px;
  display: flex;
  justify-content: center;
}

.login-card {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  position: relative;
  padding: 30px 20px;
  border: none;
}

.card-header {
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  color: #333;
  margin-bottom: 25px;
  margin-top: 5px;
}

/* 输入框样式调整以符合设计图，带圆角的灰色底色 */
:deep(.el-input__wrapper) {
  box-shadow: none !important;
  background-color: #f7f8fa;
  border-radius: 8px;
  padding: 4px 15px;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #6b66f5 inset !important;
  background-color: #ffffff;
}

:deep(.el-input__prefix-inner) {
  font-size: 16px;
  color: #a8abb2;
}

.form-options {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 20px;
  margin-top: -5px;
}

.form-options .el-checkbox {
  color: #888;
  font-size: 13px;
}

:deep(.form-options .el-checkbox__input.is-checked + .el-checkbox__label) {
  color: #888;
}

.agreement-link {
  color: #409eff;
  text-decoration: none;
}

.agreement-link:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  background-color: #6b66f5;
  border-color: #6b66f5;
  border-radius: 8px;
  letter-spacing: 4px;
}

.login-btn:hover {
  background-color: #5a55d4;
  border-color: #5a55d4;
}

.form-links {
  text-align: center;
  margin-top: 5px;
  font-size: 13px;
  color: #999;
}

.form-links span {
  margin-right: 5px;
}

.form-links a {
  color: #6b66f5;
  text-decoration: none;
  transition: color 0.3s;
}

.form-links a:hover {
  color: #5a55d4;
}

/* 协议弹窗样式 */
:deep(.agreement-dialog) {
  border-radius: 12px;
}

.agreement-content {
  max-height: 60vh;
  overflow-y: auto;
  padding: 0 10px;
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
}

.agreement-content .ag-meta {
  color: #666;
  font-size: 13px;
  margin-bottom: 20px;
}

.agreement-content h3 {
  margin-top: 25px;
  margin-bottom: 10px;
  font-size: 16px;
  color: #1a1a1a;
  border-left: 4px solid #6b66f5;
  padding-left: 8px;
}

.agreement-content h4 {
  margin-top: 15px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
}

.agreement-content p {
  margin-bottom: 15px;
  text-align: justify;
}

.agreement-content ul {
  padding-left: 20px;
  margin-bottom: 15px;
}

.agreement-content ul li {
  margin-bottom: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 20px;
}

/* 移动端及小屏幕适配 */
@media screen and (max-width: 992px) {
  .login-container {
    width: 100%;
    padding: 0 20px;
    justify-content: center;
  }

  .login-left {
    display: none;
  }

  .login-right {
    width: 100%;
    max-width: 450px;
  }
}

@media screen and (max-width: 768px) {
  :deep(.agreement-dialog) {
    width: 90% !important;
  }
}

@media screen and (max-width: 576px) {
  .login-container {
    padding: 0 16px;
  }

  .login-card {
    padding: 25px 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  }

  .login-wrapper::before {
    width: 250px;
    height: 250px;
    top: -50px;
    left: -50px;
  }

  .dialog-footer {
    flex-direction: column;
    gap: 12px;
  }

  .dialog-footer .el-button {
    width: 100%;
    margin-left: 0 !important;
  }
}
</style>
