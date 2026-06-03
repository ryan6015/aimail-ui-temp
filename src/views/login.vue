<template>
  <div class="login-wrapper">
    <div class="login-container">
      <!-- 左侧插画区域 -->
      <div class="login-left">
        <!-- 这里可以用一张插画图片代替 -->
        <div class="illustration-placeholder">
          <img :src="loginIllustration" alt="illustration" class="mock-img" />
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="login-right">
        <el-card class="login-card" shadow="never">
          <div class="card-header">
            <span>账号登录</span>
          </div>

          <el-form
            ref="loginFormRef"
            autocomplete="off"
            :model="loginForm"
            :rules="loginRules"
            label-width="0"
            size="large"
          >
            <el-form-item prop="account">
              <el-input v-model="loginForm.account" placeholder="邮箱账号或手机号码" clearable />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>

            <div class="form-options">
              <el-checkbox v-model="rememberMe">30天内免登录</el-checkbox>
            </div>

            <el-form-item>
              <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
                登 录
              </el-button>
            </el-form-item>

            <div class="form-links">
              <a href="#">忘记密码</a>
              <el-divider direction="vertical" />
              <router-link to="/register">注册新账号</router-link>
            </div>
          </el-form>
        </el-card>
      </div>
    </div>
    <!-- 底部页脚信息 -->
    <div class="login-footer">
      <div class="copyright">Copyright © 2024-2026 奇语 (QiYu) · 助力完成 AI 时代最后一公里</div>
      <div class="version-info" v-if="versionDisplay">
        {{ versionDisplay }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import md5 from 'md5'
import loginIllustration from '@/utils/images/分组 2.png'
import { apiLoginUser, apiGetSysInfo } from '@/apis/user.js'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const rememberMe = ref(false)
const versionDisplay = ref('')

// 版本号获取与比对逻辑
const initVersionInfo = async () => {
  const feVersion = import.meta.env.VITE_APP_VERSION || 'unknown'
  try {
    const res = await apiGetSysInfo()
    const beVersion = res.data?.version || 'unknown'

    if (feVersion === beVersion) {
      // 如果一致，只显示一个（如 prod 环境的 tag）
      versionDisplay.value = `Version: ${feVersion}`
    } else {
      // 如果不一致，显示双版本（如 dev 环境不同的 commit id）
      versionDisplay.value = `FE: ${feVersion} | BE: ${beVersion}`
    }
  } catch (error) {
    // 报错静默处理，至少显示前端版本
    console.error('获取后端版本失败:', error)
    versionDisplay.value = `Version: ${feVersion}`
  }
}

onMounted(() => {
  initVersionInfo()
})

const loginForm = reactive({
  account: '',
  password: '',
})

const loginRules = reactive({
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/,
      message: '6-20位，必须包含字母和数字，允许特殊字符',
      trigger: 'blur',
    },
  ],
})

const loginFormRef = ref(null)

const handleLogin = () => {
  if (!loginFormRef.value) return
  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 根据需求映射参数属性名
        const loginParams = {
          userName: loginForm.account,
          userPwd: md5(loginForm.password),
        }

        console.log('正在调用 apiLoginUser 接口，参数: ', loginParams)
        const res = await apiLoginUser(loginParams)
        console.log('登录接口返回：', res) // 调试打印完整响应以便核对字段

        ElMessage.success('登录成功')

        // 存储用户信息到本地
        localStorage.setItem('userName', loginParams.userName)
        if (res.data && res.data.userId) {
          localStorage.setItem('userId', res.data.userId)
          localStorage.setItem('userType', String(res.data.userType)) // 新增：存储用户类型
        }

        // 获取后端返回响应体里的 token 并进行本地存储
        const token = res.token || (res.data && res.data.token) || 'token'
        if (token) {
          localStorage.setItem('token', token)
        }

        // 登录成功后跳转到主界面的仪表盘重定向路由
        router.push('/')
      } catch (error) {
        console.error('登录失败:', error)
        ElMessage.error(error.message || '账号或密码错误，请重试')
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
  /* 背景近似设计图的粉紫色渐变 */
  background: linear-gradient(135deg, #fff2f6 0%, #e2eafc 50%, #fbdff0 100%);
  position: relative;
  overflow: hidden;
}

.login-footer {
  position: absolute;
  bottom: 24px;
  left: 0;
  width: 100%;
  text-align: center;
  z-index: 10;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.copyright {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.version-info {
  font-size: 11px;
  color: #94a3b8;
  opacity: 0.8;
}

/* 装饰背景元素 */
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

/* 右上角二维码图标槽位 */
.qr-code-corner {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  opacity: 0.8;
}

.qr-code-corner:hover {
  opacity: 1;
}

.card-header {
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  color: #333;
  margin-bottom: 30px;
  margin-top: 10px;
}

/* 输入框样式调整以符合设计图 */
:deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #e4e7ed inset;
  padding: 2px 15px;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #6b66f5 inset !important;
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

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  background-color: #6b66f5;
  /* 类似截图的紫色 */
  border-color: #6b66f5;
  border-radius: 6px;
  letter-spacing: 4px;
}

.login-btn:hover {
  background-color: #5a55d4;
  border-color: #5a55d4;
}

.form-links {
  text-align: center;
  margin-top: 10px;
  font-size: 13px;
  color: #999;
}

.form-links a {
  color: #999;
  text-decoration: none;
  transition: color 0.3s;
}

.form-links a:hover {
  color: #6b66f5;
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
}
</style>
