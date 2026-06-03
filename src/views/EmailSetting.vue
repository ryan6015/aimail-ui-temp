<template>
  <el-container class="config-page">
    <el-aside width="200px" class="setting-aside">
      <el-menu :default-active="activePath" class="setting-menu" router>
        <el-menu-item index="/emailSettings/monitoringEmail">
          <el-icon>
            <Calendar />
          </el-icon>
          <span>监控邮箱</span>
        </el-menu-item>
        <el-menu-item index="/emailSettings/filterRules">
          <el-icon>
            <Filter />
          </el-icon>
          <!-- Replace with available icon if Filter not available, or keep Calendar -->
          <span>过滤规则</span>
        </el-menu-item>
        <el-menu-item index="/emailSettings/queryUser">
          <el-icon>
            <User />
          </el-icon>
          <!-- Replace with available icon if User not available, or keep Calendar -->
          <span>查询用户</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-main class="setting-main">
      <router-view></router-view>
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Calendar, Filter, User } from '@element-plus/icons-vue'

const route = useRoute()
const activePath = computed(() => route.path)
</script>

<style scoped>
.config-page {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
  min-height: calc(100vh - 120px);
  overflow: hidden;
}

.setting-aside {
  border-right: 1px solid #f1f5f9;
  background-color: #ffffff;
}

.setting-menu {
  border-right: none;
  height: 100%;
}

.setting-menu .el-menu-item {
  color: #475569;
  font-weight: 500;
  margin: 8px;
  border-radius: 8px;
}

.setting-menu .el-menu-item.is-active {
  background-color: #4f46e5 !important;
  color: white !important;
  font-weight: 600;
}

.setting-main {
  padding: 32px;
  background-color: #ffffff;
}
</style>
