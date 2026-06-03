<template>
  <el-container class="layout-container">
    <!-- 移动端侧边栏的遮罩层 -->
    <div class="mobile-overlay" v-if="isMobileMenuOpen" @click="closeMenu"></div>

    <!-- Sidebar -->
    <el-aside width="240px" class="aside" :class="{ 'mobile-show': isMobileMenuOpen }">
      <div class="logo">
        <el-icon :size="24" color="#4F46E5">
          <Promotion />
        </el-icon>
        <span class="logo-text">邮箱智能体</span>
      </div>

      <el-menu :default-active="route.path" class="el-menu-vertical" router @select="closeMenu">
        <el-menu-item index="/dashboard">
          <el-icon>
            <Odometer />
          </el-icon>
          <span>仪表盘</span>
        </el-menu-item>

        <el-menu-item index="/inbox">
          <el-icon>
            <Box />
          </el-icon>
          <span>收件箱</span>
        </el-menu-item>

        <el-menu-item index="/monitoringEmail">
          <el-icon>
            <Calendar />
          </el-icon>
          <span>监控邮箱</span>
        </el-menu-item>

        <el-menu-item index="/filterRules">
          <el-icon>
            <Filter />
          </el-icon>
          <span>过滤规则</span>
        </el-menu-item>

        <el-menu-item index="/queryUser" v-if="userType === '1'">
          <el-icon>
            <User />
          </el-icon>
          <span>查询用户</span>
        </el-menu-item>

        <el-menu-item index="/userSetting">
          <el-icon>
            <User />
          </el-icon>
          <span>个人设置</span>
        </el-menu-item>

        <el-menu-item index="" @click="handleGoToKnowledgeBase">
          <el-icon>
            <Collection />
          </el-icon>
          <span>邮件知识库</span>
        </el-menu-item>
      </el-menu>

      <div class="logout-section" @click="handleLogout">
        <div class="logout-btn">
          <el-icon>
            <SwitchButton />
          </el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </el-aside>

    <el-container class="main-container">
      <!-- Header -->
      <el-header class="header">
        <div class="mobile-menu-btn" @click="toggleMenu">
          <el-icon :size="24">
            <Fold />
          </el-icon>
        </div>
        <div class="breadcrumb-container">
          <el-breadcrumb separator=">">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentRouteName">{{ currentRouteName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="actions">
          <div
            class="auto-reply-switch"
            style="display: flex; align-items: center; gap: 8px; margin-right: 12px"
          >
            <span style="font-size: 14px; color: #4b5563; font-weight: 500">AI 自动回复</span>
            <el-switch
              v-model="autoReplySwitch"
              @change="handleToggleAutoReply"
              :loading="isToggling"
              style="--el-switch-on-color: #4f46e5"
            />
          </div>
        </div>

        <div class="user-profile" @click="goToUserSetting">
          <div class="greeting">
            <span class="hello">Hello,</span>
            <span class="name">{{ userName || '管理员' }}</span>
          </div>
          <el-avatar
            :size="44"
            src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
          />
        </div>
      </el-header>

      <!-- Main Content -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Promotion,
  Odometer,
  Box,
  SwitchButton,
  Fold,
  Calendar,
  Filter,
  User,
  Collection,
} from '@element-plus/icons-vue'
import { apiToggleAutoReply } from '@/apis/Inbox.js'
import { apiQueryConfig } from '@/apis/setting.js'
import { apiGetSsoLink } from '@/apis/weknora.js'

const route = useRoute()
const router = useRouter()

const routeMap = {
  '/dashboard': '仪表盘',
  '/inbox': '收件箱',
  '/monitoringEmail': '监控邮箱',
  '/filterRules': '过滤规则',
  '/queryUser': '查询用户',
}
const currentRouteName = computed(() => routeMap[route.path] || routeMap[route.meta?.title] || '')

const userName = ref(localStorage.getItem('userName'))
const userId = ref(localStorage.getItem('userId'))
const userType = ref(localStorage.getItem('userType')) // 新增：获取用户类型
const isMobileMenuOpen = ref(false)

const autoReplySwitch = ref(localStorage.getItem('autoReply') === '1')
const isToggling = ref(false)
const configuredEmail = ref('')

const checkEmailConfig = () => {
  apiQueryConfig({
    module: 'monitored_email',
    params: {
      userId: Number(userId.value),
      page: 1,
    },
  })
    .then((res) => {
      if (res && res.data && res.data.length > 0) {
        configuredEmail.value =
          res.data[0].email_address || res.data[0].email || res.data[0].username || ''
      }
    })
    .catch((err) => {
      console.error(err)
    })
}

onMounted(() => {
  checkEmailConfig()
})

const handleToggleAutoReply = (val) => {
  if (!configuredEmail.value) {
    ElMessage.warning('未能获取到已配置的邮箱地址，请前往邮箱配置页面设置')
    autoReplySwitch.value = !val
    return
  }
  isToggling.value = true
  apiToggleAutoReply({
    email_address: configuredEmail.value,
    switch: val ? 1 : 0,
    userId: String(userId.value),
  })
    .then((res) => {
      if (val) {
        console.log(res)
        ElMessage.success('已开启 AI 自动回复')
      } else {
        ElMessage.warning('已关闭 AI 自动回复')
      }
      localStorage.setItem('autoReply', val ? '1' : '0')
    })
    .catch((err) => {
      console.error('切换自动回复失败:', err)
      ElMessage.error(err.message || '切换自动回复失败')
      autoReplySwitch.value = !val
    })
    .finally(() => {
      isToggling.value = false
    })
}

const toggleMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const handleGoToKnowledgeBase = async () => {
  console.log('[知识库] 开始请求 SSO 链接...')
  const ssoWin = window.open('about:blank', '_blank')
  try {
    const res = await apiGetSsoLink()
    console.log('[知识库] SSO API 响应:', res)
    if (res && res.data && res.data.url) {
      console.log('[知识库] 跳转至:', res.data.url)
      ssoWin.location.href = res.data.url
    } else {
      console.error('[知识库] 响应缺少 url 字段:', res)
      throw new Error('未能生成有效的访问链接')
    }
  } catch (error) {
    ssoWin.close()
    console.error('[知识库] 跳转失败:', error)
    const errMsg = error?.message || error?.msg || String(error)
    ElMessageBox.alert(`知识库访问失败：${errMsg}`, '访问提示')
  }
}

const goToUserSetting = () => {
  router.push('/userSetting')
}

const closeMenu = () => {
  if (window.innerWidth <= 768) {
    isMobileMenuOpen.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('userName')
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  background-color: #f8fafc;
}

.aside {
  background-color: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: all 0.3s;
  z-index: 1000;
}

.logo {
  height: 80px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: -0.5px;
}

.el-menu-vertical {
  border-right: none;
  flex: 1;
}

.el-menu-item {
  height: 56px;
  margin: 4px 12px;
  border-radius: 12px;
  color: #64748b;
  font-weight: 600;
}

.el-menu-item:hover {
  background-color: #f1f5f9 !important;
  color: #4f46e5;
}

.el-menu-item.is-active {
  background-color: #f1f5f9 !important;
  color: #4f46e5;
}

.logout-section {
  padding: 24px;
  border-top: 1px solid #f1f5f9;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  color: #ef4444;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.2s;
}

.logout-btn:hover {
  background-color: #fef2f2;
}

.main-container {
  flex-direction: column;
}

.header {
  background-color: #ffffff;
  height: 80px !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  border-bottom: 1px solid #e2e8f0;
}

.breadcrumb-container {
  flex: 1;
  margin-left: 12px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.user-profile:hover {
  background-color: #f8fafc;
}

.greeting {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.hello {
  font-size: 12px;
  color: #64748b;
}

.name {
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
}

.main-content {
  padding: 32px;
  overflow-y: auto;
}

.mobile-menu-btn {
  display: none;
  cursor: pointer;
}

@media (max-width: 768px) {
  .aside {
    position: fixed;
    left: -240px;
    top: 0;
    bottom: 0;
  }

  .aside.mobile-show {
    left: 0;
  }

  .mobile-menu-btn {
    display: block;
  }

  .mobile-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
  }

  .header {
    padding: 0 16px;
  }

  .breadcrumb-container {
    display: none;
  }
}
</style>
