<template>
  <div class="dashboard-page">
    <div class="page-header">
      <div class="title-section">
        <h2>欢迎回来，{{ userName || '管理员' }}</h2>
        <p>您的专属AI邮箱管理助手</p>
      </div>
      <div class="header-actions">
        <div
          class="fetch-btn"
          @click="handleGetEmail"
          :style="{
            cursor: !hasEmailConfig || isFetching ? 'not-allowed' : 'pointer',
            opacity: !hasEmailConfig || isFetching ? 0.7 : 1,
          }"
        >
          <el-icon :size="18" color="#4f46e5" :class="{ 'is-loading': isFetching }">
            <Refresh />
          </el-icon>
          <span class="btn-text"
            >{{
              !hasEmailConfig ? '请先配置邮件' : isFetching ? '正在获取邮件中...' : '获取最新邮件'
            }}
          </span>
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <el-row :gutter="24" class="summary-cards">
      <el-col :span="6">
        <div class="summary-card" style="cursor: pointer" @click="goToInbox('ai')">
          <div class="icon-box" style="background: #eef2ff">
            <el-icon color="#4f46e5" :size="24">
              <Cpu />
            </el-icon>
          </div>
          <div class="info">
            <h3>{{ aiProcessedEmailsCount }}</h3>
            <p>AI 已处理</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="summary-card" style="cursor: pointer" @click="goToInbox('manual')">
          <div class="icon-box" style="background: #eff6ff">
            <el-icon color="#4f46e5" :size="24">
              <User />
            </el-icon>
          </div>
          <div class="info">
            <h3>{{ manualProcessEmailsCount }}</h3>
            <p>待人工处理</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="summary-card" style="cursor: pointer" @click="goToInbox('all', 'high')">
          <div class="icon-box" style="background: #eff6ff">
            <el-icon color="#3b82f6" :size="24">
              <WarningFilled />
            </el-icon>
          </div>
          <div class="info">
            <h3>{{ highPriorityCount }}</h3>
            <p>重点关注</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="summary-card" style="cursor: pointer" @click="goToInbox('other')">
          <div class="icon-box" style="background: #e0f2fe">
            <el-icon color="#0ea5e9" :size="24">
              <Tickets />
            </el-icon>
          </div>
          <div class="info">
            <h3>{{ otherProcessEmailsCount }}</h3>
            <p>任务追踪</p>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" class="main-charts">
      <!-- 优先级分布 -->
      <el-col :span="10">
        <div class="card orders-card">
          <div class="card-header">
            <div>
              <h3>优先级分布</h3>
              <p>查看你近1个月的邮件优先级</p>
            </div>
          </div>

          <div class="orders-content">
            <div class="orders-stats">
              <div class="stat-item high-priority">
                <h2>{{ highPriorityCount }}</h2>
                <p>高优先级</p>
              </div>
              <div class="stat-item medium-priority">
                <h2>{{ mediumPriorityCount }}</h2>
                <p>中优先级</p>
              </div>
              <div class="stat-item low-priority">
                <h2>{{ lowPriorityCount }}</h2>
                <p>低优先级</p>
              </div>
            </div>

            <!-- 环形图表  -->
            <div class="orders-bottom" style="display: block">
              <div
                class="donut-chart-real"
                ref="donutChartRef"
                style="width: 100%; height: 220px"
              ></div>
            </div>
          </div>
        </div>
      </el-col>
      <!-- Revenue Chart -->
      <el-col :span="14">
        <div class="card revenue-card">
          <div class="card-header">
            <div>
              <h3>近7天邮件处理趋势</h3>
              <p>查看ai近7天处理邮件的趋势</p>
            </div>
          </div>
          <div class="revenue-totals">
            <div class="r-item">
              <span class="legend l-inc"></span> AI 已处理
              <h4>{{ last7DaysAiTotal }}</h4>
            </div>
            <div class="r-item">
              <span class="legend l-exp"></span> 处理总数
              <h4>{{ last7DaysTotal }}</h4>
            </div>
          </div>
          <div class="chart-area" ref="revenueChartRef"></div>
        </div>
      </el-col>
    </el-row>

    <!-- Bottom Row -->
    <el-row :gutter="24" class="bottom-row">
      <!-- Tasks Area -->
      <el-col :span="16">
        <div class="card tasks-card">
          <div
            class="card-header"
            style="
              align-items: center;
              border-bottom: 1px solid #f8fafc;
              padding-bottom: 16px;
              margin-bottom: 12px;
            "
          >
            <div>
              <h3 style="font-weight: bold; margin-bottom: 8px">任务追踪</h3>
              <p style="color: #999; font-size: 13px">为您提取需要优先处理的邮件事项</p>
            </div>
          </div>

          <div
            class="task-list"
            @scroll="handleTaskScroll"
            style="max-height: 480px; overflow-y: auto"
          >
            <div class="task-item" v-for="(task, index) in filteredTaskTrackingList" :key="index">
              <div
                class="task-name"
                :title="
                  task.taskDescription || task.subject || task.mail_content?.subject || '无主题'
                "
              >
                {{ task.taskDescription || task.subject || task.mail_content?.subject || '无主题' }}
              </div>

              <div class="task-sender">
                来自：{{ task.sender || task.mail_content?.sender || '未知' }} &nbsp;&nbsp;
                {{ formatTaskTime(task.sentTime || task.mail_content?.received_time) }}
              </div>

              <div class="task-action">
                <el-button
                  type="primary"
                  size="small"
                  round
                  @click="goToTaskInbox(task)"
                  class="handle-btn"
                  style="background-color: #5c6ac4; border-color: #5c6ac4"
                  >去处理</el-button
                >
              </div>
            </div>

            <div
              v-if="isTaskTrackingLoading"
              style="text-align: center; padding: 10px; color: #999; font-size: 12px"
            >
              加载中...
            </div>

            <el-empty
              v-if="!filteredTaskTrackingList || filteredTaskTrackingList.length === 0"
              description="暂无任务追踪"
              :image-size="60"
            ></el-empty>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="manage-layout-card ai-dynamic-card">
          <div class="card-header">
            <h3>AI 处理记录</h3>
            <p>实时监控智能体操作记录</p>
          </div>

          <div class="activity-list">
            <template v-if="activeLogValue && activeLogValue.length > 0">
              <div class="scroll-wrapper" :class="{ 'is-scrolling': activeLogValue.length > 4 }">
                <div class="scroll-group">
                  <div class="activity-item" v-for="item in activeLogValue" :key="item.id">
                    <div class="activity-content">
                      <h4>{{ item.action_text || item.subject || '无标题' }}</h4>
                      <span>{{ item.time || item.raw_time }}</span>
                    </div>
                  </div>
                </div>
                <!-- 复制一份用于无缝滚动 -->
                <div class="scroll-group" aria-hidden="true" v-if="activeLogValue.length > 4">
                  <div class="activity-item" v-for="item in activeLogValue" :key="`dup-${item.id}`">
                    <div class="activity-content">
                      <h4>{{ item.action_text || item.subject || '无标题' }}</h4>
                      <span>{{ item.time || item.raw_time }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <el-empty v-else description="暂无近期动态" :image-size="60"></el-empty>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, ref, markRaw, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Refresh, Cpu, User, WarningFilled, Tickets } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  apiFetchEmail,
  apiQueryAIProcessedEmails,
  apiQueryHighPriorityEmails,
  apiQueryManualProcessEmails,
  apiQueryOtherProcessEmails,
  apiTaskTrackingEmails,
} from '@/apis/Inbox.js'
import { apiGetLast7Days, apiGetActivityLog } from '@/apis/dashboard.js'
import { apiQueryConfig } from '@/apis/setting.js'

const userName = ref('')
const router = useRouter()
const revenueChartRef = ref(null)

const goToInbox = (type, filter) => {
  const query = { type }
  if (filter) {
    query.filter = filter
  }
  router.push({ path: '/inbox', query })
}

const donutChartRef = ref(null) // eCharts环形图表
const userId = localStorage.getItem('userId')
const aiProcessedEmailsCount = ref(0)
const manualProcessEmailsCount = ref(0)
const otherProcessEmailsCount = ref(0)
const isFetching = ref(false) // 加载状态
const hasEmailConfig = ref(false) // 是否配置了邮箱

const highPriorityTasks = ref([]) // 即将截止的高优任务
const taskTrackingList = ref([]) // 任务追踪列表
const taskTrackingPage = ref(1) // 任务追踪当前页码
const isTaskTrackingLoading = ref(false) // 任务追踪是否加载中
const taskTimeFilter = ref('all') // 任务时间筛选

const formatTaskTime = (timeStr) => {
  if (!timeStr) return '暂无'
  const d = new Date(timeStr)
  if (isNaN(d.getTime())) return timeStr
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const goToTaskInbox = (task) => {
  // 跳转到收件箱的“任务追踪”类型并传递任务 ID
  router.push({ path: '/inbox', query: { type: 'other', taskId: task.id } })
}

const filteredTaskTrackingList = computed(() => {
  if (taskTimeFilter.value === 'all') {
    return taskTrackingList.value
  }

  const now = new Date()

  return taskTrackingList.value.filter((task) => {
    // 获取时间字段 (支持 sentTime / received_time / received_timestamp)
    let timestamp =
      task.sentTime ||
      task.mail_content?.received_time ||
      task.mail_content?.received_timestamp ||
      task.mail_content?.received_timestam
    if (!timestamp) return true

    let taskDate
    if (typeof timestamp === 'string' && isNaN(Number(timestamp))) {
      taskDate = new Date(timestamp)
    } else {
      let tsNumber = Number(timestamp)
      if (String(tsNumber).length === 10) {
        tsNumber *= 1000
      }
      taskDate = new Date(tsNumber)
    }

    if (taskTimeFilter.value === 'today') {
      return taskDate.toDateString() === now.toDateString()
    } else if (taskTimeFilter.value === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      return taskDate >= oneWeekAgo && taskDate <= now
    }
    return true
  })
})

// const filteredHighPriorityTasks = computed(() => {
//   if (taskTimeFilter.value === 'all') {
//     return highPriorityTasks.value
//   }

//   const now = new Date()

//   return highPriorityTasks.value.filter((task) => {
//     // 获取时间戳字段 (兼容可能存在拼写为received_timestam或received_timestamp)
//     let timestamp = task.mail_content?.received_timestamp || task.mail_content?.received_timestam
//     if (!timestamp) return true

//     // 如果是10位时间戳（秒），需要乘以1000转为毫秒
//     if (String(timestamp).length === 10) {
//       timestamp = Number(timestamp) * 1000
//     } else {
//       timestamp = Number(timestamp)
//     }

//     const taskDate = new Date(timestamp)

//     if (taskTimeFilter.value === 'today') {
//       return taskDate.toDateString() === now.toDateString()
//     } else if (taskTimeFilter.value === 'week') {
//       const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
//       return taskDate >= oneWeekAgo && taskDate <= now
//     }
//     return true
//   })
// })

const last7DaysAiTotal = ref(0)
const last7DaysTotal = ref(0)

const highPriorityCount = ref(0)
const mediumPriorityCount = ref(0)
const lowPriorityCount = ref(0)
const highPriorityPercent = ref(0)
const mediumPriorityPercent = ref(0)
const lowPriorityPercent = ref(0)

let revChartInstance = null // 保存折线图实例
let donutChartInstance = null // 保存环形图实例

const extractMailResultsPayload = (response) => {
  const payload = response?.data ?? response

  if (!payload || Array.isArray(payload)) {
    return null
  }

  return payload
}

const applyPriorityDistribution = (importanceStats = {}) => {
  highPriorityCount.value = Number(importanceStats['高'] ?? 0)
  mediumPriorityCount.value = Number(importanceStats['中'] ?? 0)
  lowPriorityCount.value = Number(importanceStats['低'] ?? 0)

  const total = highPriorityCount.value + mediumPriorityCount.value + lowPriorityCount.value
  if (total > 0) {
    highPriorityPercent.value = Math.round((highPriorityCount.value / total) * 100)
    mediumPriorityPercent.value = Math.round((mediumPriorityCount.value / total) * 100)
    lowPriorityPercent.value = Math.round((lowPriorityCount.value / total) * 100)
  } else {
    highPriorityPercent.value = 0
    mediumPriorityPercent.value = 0
    lowPriorityPercent.value = 0
  }

  if (donutChartInstance) {
    donutChartInstance.setOption({
      series: [
        {
          data: [
            {
              value: highPriorityCount.value,
              name: '高优先级',
              itemStyle: { color: '#ef4444' },
            },
            {
              value: mediumPriorityCount.value,
              name: '中优先级',
              itemStyle: { color: '#22c55e' },
            },
            {
              value: lowPriorityCount.value,
              name: '低优先级',
              itemStyle: { color: '#334155' },
            },
          ],
        },
      ],
    })
  }
}

// 获取邮件数据的标记，用于判定是否首次返回
const firstFetchDone = ref(false)

// 立即获取邮件
const handleGetEmail = () => {
  if (!hasEmailConfig.value) {
    ElMessage.warning('请先配置邮件监控')
    return
  }

  if (isFetching.value || firstFetchDone.value) {
    return
  }

  isFetching.value = true
  ElMessage.info('正在获取邮件中...')

  apiFetchEmail({ userId: Number(userId) })
    .then((response) => {
      console.log('最新邮件:', response)
      // ElMessage.success('任务完成')
    })
    .catch((error) => {
      ElMessage.error(error?.message || '获取失败')
    })
    .finally(() => {
      isFetching.value = false
      firstFetchDone.value = true
      // 防抖
      setTimeout(() => {
        firstFetchDone.value = false
      }, 10000)
    })
}

// 获取AI已处理邮件的接口
const getQueryAIProcessedEmails = () => {
  // 这里可以调用获取AI处理后邮件的接口
  apiQueryAIProcessedEmails({ userId: Number(userId) }).then((res) => {
    console.log('AI处理后的邮件:', res)
    aiProcessedEmailsCount.value =
      res.data?.total ?? res.data?.list?.length ?? res.data?.length ?? 0
  })
}

// 获取待人工处理邮件的接口
const getQueryManualProcessEmails = () => {
  apiQueryManualProcessEmails({ userId: Number(userId) }).then((res) => {
    console.log('待人工处理的邮件:', res)
    manualProcessEmailsCount.value = res.data?.total || res.data?.length || 0
  })
}

// 获取重点关注邮件接口
const getQueryHighPriorityEmails = () => {
  apiQueryHighPriorityEmails({ userId: Number(userId) }).then((res) => {
    console.log('重点关注邮件:', res)

    const payload = extractMailResultsPayload(res)
    const mailData = payload?.data ?? payload
    const highPriorityList = Array.isArray(mailData?.list)
      ? mailData.list
      : Array.isArray(payload?.list)
        ? payload.list
        : []

    highPriorityCount.value = Number(
      mailData?.total ?? payload?.total ?? highPriorityList.length ?? 0,
    )
    highPriorityTasks.value = highPriorityList

    const importanceStats =
      mailData?.stats?.importance_stats ||
      payload?.stats?.importance_stats ||
      res?.stats?.importance_stats

    if (importanceStats) {
      applyPriorityDistribution(importanceStats)
    }
  })
}

// 获取任务追踪（图1区域）邮件统计接口
const getTaskTrackingEmails = () => {
  apiTaskTrackingEmails({ userId: Number(userId) }).then((res) => {
    console.log('任务追踪统计（图1区域）:', res)
    const payload = res?.data ?? res
    const list = Array.isArray(payload?.list) ? payload.list : Array.isArray(payload) ? payload : []
    otherProcessEmailsCount.value = payload?.total ?? list.length
  })
}

// 获取任务追踪（图2区域）的邮件接口
const getQueryOtherProcessEmails = (page = 1) => {
  if (isTaskTrackingLoading.value || page > 10) return
  isTaskTrackingLoading.value = true

  apiQueryOtherProcessEmails({ userId: Number(userId), page, limit: 6 })
    .then((res) => {
      console.log('任务追踪的邮件（图2区域）:', res)
      const payload = res?.data ?? res
      const list = Array.isArray(payload?.list)
        ? payload.list
        : Array.isArray(payload)
          ? payload
          : []

      // 根据收件时间倒序排列
      const sortedList = list.sort((a, b) => {
        const timeA = new Date(a.sentTime || a.mail_content?.received_time || 0).getTime()
        const timeB = new Date(b.sentTime || b.mail_content?.received_time || 0).getTime()
        return timeB - timeA
      })

      if (page === 1) {
        taskTrackingList.value = sortedList
      } else {
        taskTrackingList.value.push(...sortedList)
      }

      taskTrackingPage.value = page
    })
    .finally(() => {
      isTaskTrackingLoading.value = false
    })
}

const handleTaskScroll = (e) => {
  const { scrollTop, clientHeight, scrollHeight } = e.target
  if (scrollTop + clientHeight >= scrollHeight - 20) {
    if (!isTaskTrackingLoading.value && taskTrackingPage.value < 10) {
      // 触底加载下一页 (最多10页)
      getQueryOtherProcessEmails(taskTrackingPage.value + 1)
    }
  }
}

const getLast7Days = () => {
  apiGetLast7Days({ userId: Number(userId) }).then((res) => {
    console.log('近7天处理统计数据:', res)
    if (res && res.data) {
      if (res.data.ai) {
        last7DaysAiTotal.value = res.data.ai.reduce((partialSum, a) => partialSum + a, 0)
      }
      if (res.data.total) {
        last7DaysTotal.value = res.data.total.reduce((partialSum, a) => partialSum + a, 0)
      }

      if (revChartInstance) {
        revChartInstance.setOption({
          xAxis: { data: res.data.labels || [] },
          series: [
            { name: 'Income', data: res.data.ai || [] },
            { name: 'Expense', data: res.data.total || [] },
          ],
        })
      }
    }
  })
}

const activeLogValue = ref([]) // AI活动日志数据

const getActivityLog = () => {
  apiGetActivityLog({
    userId: Number(userId),
    limit: 50,
  }).then((res) => {
    activeLogValue.value = (res.data || []).slice(0, 50)
  })
}

const checkEmailConfig = () => {
  apiQueryConfig({
    module: 'monitored_email',
    params: {
      userId: Number(userId),
    },
  })
    .then((res) => {
      if (res && res.data && res.data.length > 0) {
        hasEmailConfig.value = true
      } else {
        hasEmailConfig.value = false
      }
    })
    .catch(() => {
      hasEmailConfig.value = false
    })
}

onMounted(() => {
  checkEmailConfig() // 检查是否配置了邮箱
  getQueryAIProcessedEmails() // 获取AI处理后的邮件
  getQueryManualProcessEmails() // 获取待人工处理的邮件
  getQueryHighPriorityEmails() // 获取重点关注邮件
  getTaskTrackingEmails() // 获取任务追踪（图1区域）统计
  getQueryOtherProcessEmails() // 获取其他处理状态的邮件
  getLast7Days() // 获取近7天处理统计数据
  getActivityLog() // 获取AI活动日志

  userName.value = localStorage.getItem('userName') || ''
  // eCharts环形图表
  if (donutChartRef.value) {
    donutChartInstance = markRaw(echarts.init(donutChartRef.value))
    donutChartInstance.setOption({
      legend: {
        top: 'bottom',
      },
      toolbox: {
        show: true,
        feature: {
          mark: { show: true },
        },
      },
      series: [
        {
          name: 'Nightingale Chart',
          type: 'pie',
          radius: [20, 80],
          center: ['50%', '45%'],
          roseType: 'area',
          itemStyle: {
            borderRadius: 8,
          },
          data: [
            { value: 0, name: '高优先级', itemStyle: { color: '#ef4444' } },
            { value: 0, name: '中优先级', itemStyle: { color: '#22c55e' } },
            { value: 0, name: '低优先级', itemStyle: { color: '#334155' } },
          ],
        },
      ],
    })
  }

  if (revenueChartRef.value) {
    revChartInstance = markRaw(echarts.init(revenueChartRef.value))
    revChartInstance.setOption({
      grid: { left: '40px', right: '20px', top: '20px', bottom: '30px' },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#94a3b8' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: {
          color: '#94a3b8',
          formatter: (value) => (value === 0 ? '0' : value / 1),
        },
      },
      series: [
        {
          name: 'Income',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 3, color: '#3b82f6' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59,130,246,0.2)' },
              { offset: 1, color: 'rgba(59,130,246,0)' },
            ]),
          },
          data: [120, 20, 139, 256, 32, 34, 23],
        },
        {
          name: 'Expense',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 3, color: '#d946ef' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(217,70,239,0.2)' },
              { offset: 1, color: 'rgba(217,70,239,0)' },
            ]),
          },
          data: [231, 23, 85, 87, 74, 123, 442],
        },
      ],
    })
  }
})
</script>

<style scoped>
.dashboard-page {
  padding: 0 0 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.title-section h2 {
  margin: 0 0 8px;
  font-weight: 800;
  font-size: 24px;
  color: #0f172a;
}

.title-section p {
  margin: 0;
  color: #94a3b8;
  font-size: 14px;
}

.fetch-btn {
  display: flex;
  align-items: center;
  background: white;
  padding: 12px 20px;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.fetch-btn:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
}

.fetch-btn .btn-text {
  font-size: 14px;
  color: #0f172a;
  font-weight: 700;
}

.summary-cards {
  margin-bottom: 24px;
}

.summary-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.summary-card .icon-box {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.summary-card h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
}

.summary-card p {
  margin: 4px 0 8px;
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.stat {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
}

/* 
.stat.green {
  color: #22c55e;
}

.stat.red {
  color: #ef4444;
}

.stat.yellow {
  color: #f59e0b;
} */

.stat.gray {
  color: #94a3b8;
}

.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.card-header h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}

.card-header p {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
}

.toggle-group {
  display: flex;
  background: #f8fafc;
  border-radius: 8px;
  padding: 4px;
}

.toggle-group span {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  border-radius: 6px;
}

.toggle-group span.active {
  background: white;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.orders-card {
  height: 420px;
}

.new-orders-banner {
  background: #eafff2;
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.new-orders-banner .number {
  background: #22c55e;
  color: white;
  border-radius: 8px;
  font-weight: 800;
  width: 40px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.new-orders-banner .label {
  flex: 1;
  font-weight: 700;
  color: #0f172a;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.new-orders-banner .dot {
  width: 8px;
  height: 8px;
  background: #22c55e;
  border-radius: 50%;
}

.new-orders-banner .manage-link {
  font-size: 13px;
  color: #3b82f6;
  text-decoration: none;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.new-orders-banner.empty-banner {
  background: #f1f5f9;
}

.new-orders-banner .number.empty {
  background: #94a3b8;
}

.orders-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.stat-item {
  flex: 1;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
}

.stat-item.high-priority {
  background-color: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.2);
}

.stat-item.medium-priority {
  background-color: rgba(34, 197, 94, 0.08);
  border-color: rgba(34, 197, 94, 0.2);
}

.stat-item.low-priority {
  background-color: rgba(51, 65, 85, 0.08);
  border-color: rgba(51, 65, 85, 0.2);
}

.stat-item h2 {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
}

.stat-item p {
  margin: 0;
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.orders-bottom {
  display: flex;
  align-items: center;
  gap: 32px;
}

.donut-chart-real {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.progress-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.p-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.p-label {
  width: 100px;
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.p-bar {
  flex: 1;
  height: 6px;
  background: #f1f5f9;
  border-radius: 3px;
  overflow: hidden;
}

.p-bar .fill {
  height: 100%;
  border-radius: 3px;
}

.f1 {
  background: #ef4444;
}

.f2 {
  background: #22c55e;
}

.f3 {
  background: #334155;
}

.p-num {
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
  width: 20px;
  text-align: right;
}

.revenue-card {
  height: 420px;
}

.monthly-dropdown {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.revenue-totals {
  display: flex;
  gap: 40px;
  margin-bottom: 10px;
}

.r-item {
  display: flex;
  flex-direction: column;
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.legend {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  margin-right: 6px;
  vertical-align: middle;
}

.l-inc {
  background: #3b82f6;
}

.l-exp {
  background: #d946ef;
}

.r-item h4 {
  margin: 4px 0 0;
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  display: flex;
  align-items: baseline;
}

.r-item h4:before {
  content: ' | ';
  color: #3b82f6;
  margin-right: 6px;
  font-size: 20px;
  opacity: 0.8;
}

.r-item:last-child h4:before {
  color: #d946ef;
}

.main-charts {
  margin-bottom: 48px;
}

.chart-area {
  width: 100%;
  height: 260px;
}

.tasks-card {
  height: 280px;
  display: flex;
  flex-direction: column;
}

.task-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding-right: 8px;
}

.task-list::-webkit-scrollbar {
  width: 4px;
}

.task-list::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0;
  border-bottom: 1px solid #f1f5f9;
  background: transparent;
  transition: all 0.2s ease;
}

.task-item:last-child {
  border-bottom: none;
}

.task-item:hover {
  background: #fcfcfc;
  border-radius: 8px;
  padding-left: 12px;
  padding-right: 12px;
  margin-left: -12px;
  margin-right: -12px;
}

.task-name {
  flex: 1;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-right: 16px;
}

.task-sender {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
  margin-right: 24px;
  flex-shrink: 0;
}

.task-action {
  flex-shrink: 0;
}

.manage-layout-card {
  height: 280px;
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  position: relative;
  display: flex;
  flex-direction: column;
}

.ai-dynamic-card {
  background: #1b273e;
  box-shadow:
    0 10px 15px -3px rgba(15, 23, 42, 0.1),
    0 4px 6px -4px rgba(15, 23, 42, 0.1);
}

.ai-dynamic-card .card-header {
  margin-bottom: 20px;
}

.ai-dynamic-card .card-header h3 {
  color: #f8fafc;
}

.ai-dynamic-card .card-header p {
  color: #94a3b8;
}

.ai-dynamic-card .activity-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  /* 改为hidden以自定义无缝滚动 */
}

.scroll-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.scroll-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.scroll-wrapper.is-scrolling {
  animation: scrollUp 40s linear infinite;
}

.activity-list:hover .scroll-wrapper.is-scrolling {
  animation-play-state: paused;
}

@keyframes scrollUp {
  0% {
    transform: translateY(0);
  }

  100% {
    transform: translateY(calc(-50% - 8px));
  }
}

/* 隐藏滚动条但保留功能 */
.ai-dynamic-card .activity-list::-webkit-scrollbar {
  width: 0px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
}

.activity-icon.success {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.activity-icon.warning {
  background: rgba(234, 179, 8, 0.15);
  color: #facc15;
}

.activity-icon.primary {
  background: rgba(79, 70, 229, 0.15);
  color: #818cf8;
}

.activity-icon.info {
  background: rgba(100, 116, 139, 0.15);
  color: #94a3b8;
}

.activity-content h4 {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  color: #f1f5f9;
  white-space: normal;
  word-break: break-all;
}

.activity-content span {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

.view-all {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #1e293b;
  font-size: 13px;
  font-weight: 700;
  color: #818cf8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: color 0.2s;
}

.view-all:hover {
  color: #a5b4fc;
}

/* 移动端及小屏幕适配 */
@media screen and (max-width: 992px) {
  .summary-cards,
  .main-charts {
    flex-direction: column;
  }

  .summary-card,
  .chart-area,
  .orders-card,
  .revenue-card,
  .tasks-card,
  .ai-dynamic-card {
    width: 100% !important;
    margin-top: 16px;
  }

  .summary-cards .el-col {
    margin-bottom: 0;
  }

  :deep(.el-row),
  :deep(.el-col) {
    width: 100% !important;
    max-width: 100% !important;
    flex: none !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}

@media screen and (max-width: 768px) {
  .dashboard-page {
    padding: 0 0 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .orders-bottom {
    flex-direction: column;
    gap: 16px;
  }

  .donut-chart-real,
  .progress-list {
    width: 100% !important;
  }

  .card-header {
    flex-wrap: wrap;
    gap: 12px;
  }

  .monthly-dropdown {
    width: 100%;
    justify-content: flex-start;
    margin-top: 8px;
  }
}
</style>
