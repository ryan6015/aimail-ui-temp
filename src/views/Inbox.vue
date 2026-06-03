<template>
  <div class="inbox-page">
    <!-- 左侧邮件列表 -->
    <div class="mail-sidebar">
      <!-- 搜索区 -->
      <div class="search-section">
        <!-- 显示当前模块名 -->
        <div class="module-title" style="font-size: 18px; font-weight: bold; margin-bottom: 8px">
          {{ currentModuleName }}
        </div>
        <div style="display: flex; gap: 12px; align-items: center">
          <el-input
            v-model="searchQuery"
            placeholder="搜索"
            prefix-icon="Search"
            class="search-input"
          />
          <el-dropdown trigger="click" @command="handleFilterCommand">
            <div class="filter-btn">
              <el-icon>
                <Operation />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="all">全部邮件</el-dropdown-item>

                <!-- 任务追踪分类筛选 -->
                <template v-if="route.query.type === 'other'">
                  <el-dropdown-item
                    v-for="cat in taskCategories"
                    :key="cat"
                    :command="'category_' + cat"
                    >{{ cat }}</el-dropdown-item
                  >
                </template>

                <!-- 其他页面的优先级筛选 -->
                <template v-else>
                  <el-dropdown-item
                    v-for="level in importanceLevels"
                    :key="level.code"
                    :command="
                      level.name === '高'
                        ? 'high'
                        : level.name === '中'
                          ? 'medium'
                          : level.name === '低'
                            ? 'low'
                            : level.code.toString()
                    "
                    >{{ level.name }}优先级</el-dropdown-item
                  >
                </template>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 邮件列表 -->
      <div class="mail-list" @scroll="handleScroll">
        <div
          class="mail-item"
          v-for="mail in mailList"
          :key="mail.id"
          :class="{ active: currentMail && currentMail.id === mail.id }"
          @click="handleMailClick(mail)"
        >
          <div class="mail-content">
            <div class="mail-header">
              <span class="sender">{{ mail.mail_content.subject }}</span>
              <span class="time">{{ formatTime(getMailTime(mail)) }}</span>
            </div>
            <div class="preview-wrap">
              <p class="preview">
                {{
                  mail.mail_content.body?.length > 12
                    ? mail.mail_content.body.slice(0, 12) + '...'
                    : mail.mail_content.body
                }}
              </p>
            </div>
          </div>
        </div>

        <!-- 滚动加载状态提示 -->
        <div v-if="isLoadingMore" class="loading-more">
          <el-icon class="is-loading">
            <Loading />
          </el-icon>
          加载中...
        </div>
        <div v-if="mailList.length > 0 && currentPage >= totalPages" class="no-more">
          没有更多了
        </div>
      </div>
    </div>

    <!-- 右侧邮件详情 -->
    <div class="mail-detail" v-if="currentMail">
      <div class="detail-header">
        <div class="header-main">
          <h2>{{ currentMail.mail_content.subject }}</h2>
          <!-- 标签 -->
          <div class="tags">
            <el-tag
              v-if="currentMail.category"
              class="custom-tag"
              type="primary"
              effect="light"
              style="margin-right: 8px"
            >
              {{ currentMail.category }}
            </el-tag>
            <el-tag
              class="custom-tag"
              :type="
                { 高: 'danger', 中: 'warning', 低: 'info' }[getMailPriorityLevel(currentMail)] ||
                'info'
              "
              effect="light"
            >
              {{ getMailPriorityLevel(currentMail) }}
            </el-tag>
          </div>
          <!-- 邮件详细信息直接展示 -->
          <div style="font-size: 13px; line-height: 1.8; color: #475569; margin-top: 12px">
            <div><strong>发件人：</strong> {{ currentMail.mail_content.sender }}</div>
            <div v-if="currentMail.mail_content.to && currentMail.mail_content.to.length">
              <strong>收件人：</strong> {{ currentMail.mail_content.to.join(', ') }}
            </div>
            <div v-if="currentMail.mail_content.cc && currentMail.mail_content.cc.length">
              <strong>抄送人：</strong>
              {{
                Array.isArray(currentMail.mail_content.cc)
                  ? currentMail.mail_content.cc.join(', ')
                  : currentMail.mail_content.cc
              }}
            </div>
            <div>
              <strong>时间：</strong>
              {{ currentMail.mail_content.received_time || currentMail.process_time || '暂无' }}
            </div>
            <div
              v-if="
                currentMail.mail_content.attachments && currentMail.mail_content.attachments.length
              "
            >
              <strong>附件：</strong>
              <span v-for="(item, index) in currentMail.mail_content.attachments" :key="index">
                {{ item.filename || item.name || 'Unnamed Attachment'
                }}{{ index < currentMail.mail_content.attachments.length - 1 ? '，' : '' }}
              </span>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <span class="date">
            {{ formatTime(getMailTime(currentMail)) }}
          </span>
        </div>
      </div>

      <div class="mail-body">
        <div
          v-if="shouldRenderHtml(currentMail)"
          v-html="getMailHtmlContent(currentMail) || currentMail.mail_content.body"
        ></div>
        <div v-else style="white-space: pre-wrap; line-height: 1.8">
          {{ currentMail.mail_content.body }}
        </div>
        <!-- AI 回复建议区域 -->
        <div class="ai-suggestion-section" v-if="currentMail.reply_draft">
          <div class="suggestion-header">
            <el-icon>
              <MagicStick />
            </el-icon>
            <span>AI 回复建议</span>
          </div>
          <div class="suggestion-content">
            {{ currentMail.reply_draft }}
          </div>
          <div class="suggestion-actions">
            <el-button size="small" type="primary" plain @click="useReplyDraft"
              >使用此建议</el-button
            >
          </div>
        </div>

        <!-- 已回复内容区域（沟通历史） -->
        <div v-if="parseReplyHistory(currentMail).length > 0" class="reply-history-section">
          <div class="history-title">
            <el-icon>
              <ChatDotRound />
            </el-icon>
            <span>沟通历史 (已回复 {{ parseReplyHistory(currentMail).length }} 次)</span>
          </div>
          <div class="history-list">
            <div
              v-for="(reply, index) in parseReplyHistory(currentMail)"
              :key="index"
              class="history-item"
            >
              <div class="history-header">
                <span class="sender-tag">我</span>
                <span class="reply-time">{{
                  formatFullTime(reply.reply_time || reply.replyTime)
                }}</span>
              </div>
              <div class="history-content">
                {{ reply.reply_content || reply.replyContent }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 回复框 -->
      <div class="reply-section">
        <div v-if="currentFiles.length > 0" style="margin-bottom: 12px; padding: 0 12px">
          <el-tag
            v-for="(file, index) in currentFiles"
            :key="index"
            closable
            @close="removeFile(index)"
            style="margin-right: 8px; margin-bottom: 8px"
            type="info"
          >
            {{ file.name }}
          </el-tag>
        </div>
        <div class="reply-container">
          <el-input
            v-model="replyText"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 6 }"
            placeholder="输入您的消息..."
            class="reply-input"
          />
          <div class="reply-tools">
            <el-icon @click="triggerFileUpload" style="cursor: pointer" title="上传附件">
              <Paperclip />
            </el-icon>
            <el-button type="primary" class="send-btn" @click="sendReply">发送</el-button>
          </div>
        </div>
        <input
          type="file"
          ref="fileInputRef"
          style="display: none"
          @change="handleFileChange"
          multiple
        />
      </div>
    </div>

    <!-- 空状态 -->
    <div
      class="mail-detail empty-state"
      v-else
      style="align-items: center; justify-content: center; color: #94a3b8; font-size: 14px"
    >
      <el-icon :size="48" style="margin-bottom: 16px; color: #cbd5e1">
        <Message />
      </el-icon>
      <p>请选择一封邮件查看</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  Operation,
  Paperclip,
  Message,
  Loading,
  MagicStick,
  ChatDotRound,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  apiQueryHighPriorityEmails,
  apiQueryMailResults,
  apiSendReply,
  apiQueryAIProcessedEmails,
  apiQueryManualProcessEmails,
  apiTaskTrackingEmails,
} from '@/apis/Inbox.js'
import { apiGetUserEnums } from '@/apis/user.js'

const route = useRoute()
const searchQuery = ref('')
const replyText = ref('')
const currentFilter = ref('all')
const mailList = ref([])
const currentMail = ref(null)
const userId = localStorage.getItem('userId')
// 下滑触底加载更多
const currentPage = ref(1)
const totalPages = ref(1)
const isLoadingMore = ref(false)
const currentModuleName = ref('全部邮件')

const importanceLevels = ref([])
const taskCategories = ref([
  '工作任务与待办',
  '审批与流程类',
  '会议与日程类',
  '业务沟通与协作',
  '系统与异常类',
])

const fetchEnums = async () => {
  try {
    const res = await apiGetUserEnums()
    if (res?.data?.ImportanceLevel) {
      importanceLevels.value = res.data.ImportanceLevel
    }
  } catch (error) {
    console.error('获取枚举失败:', error)
  }
}

// 文件上传相关
// const imageInputRef = ref(null)
const fileInputRef = ref(null)
const currentFiles = ref([])

// const triggerImageUpload = () => {
//   if (imageInputRef.value) {
//     imageInputRef.value.value = ''
//     imageInputRef.value.click()
//   }
// }

const triggerFileUpload = () => {
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
    fileInputRef.value.click()
  }
}

const handleFileChange = (e) => {
  const files = Array.from(e.target.files)
  if (files.length > 0) {
    currentFiles.value.push(...files)
  }
}

const removeFile = (index) => {
  currentFiles.value.splice(index, 1)
}

const getReplyPayload = (res) => {
  const payload = res?.data ?? res
  return payload?.data ?? payload ?? {}
}

const updateRepliedMail = (mailId, replyContent, replyTime, replyHistory = null) => {
  const sourceMail =
    mailList.value.find((mail) => mail.id === mailId) ||
    (currentMail.value?.id === mailId ? currentMail.value : null)

  if (!sourceMail) return

  // 构建下一版回复历史
  let nextHistory = replyHistory
  if (!nextHistory) {
    const currentHistory = parseReplyHistory(sourceMail)
    nextHistory = [
      ...currentHistory,
      {
        reply_content: replyContent,
        reply_time: replyTime,
      },
    ]
  }

  const nextMail = {
    ...sourceMail,
    reply_content: replyContent,
    replyTime,
    reply_time: replyTime,
    reply_history: nextHistory,
  }

  if (currentMail.value?.id === mailId) {
    currentMail.value = nextMail
  }
  mailList.value = mailList.value.map((mail) => (mail.id === mailId ? nextMail : mail))
}

// 发送邮件按钮
const sendReply = () => {
  if (!currentMail.value) return
  const content = replyText.value.trim()
  if (!content) {
    ElMessage.warning('回复内容不得为空')
    return
  }
  const formData = new FormData()
  const mailId = currentMail.value.id
  formData.append('userId', String(Number(userId)))
  formData.append('mail_id', String(mailId))
  formData.append('reply_content', content)
  currentFiles.value.forEach((file) => {
    formData.append('files', file)
  })

  apiSendReply(formData)
    .then((res) => {
      ElMessage.success('邮件已发送')
      const payload = getReplyPayload(res)
      updateRepliedMail(
        mailId,
        payload.reply_content || payload.replyContent || content,
        payload.replyTime || payload.reply_time || payload.sent_time || new Date().toISOString(),
        payload.reply_history || payload.replyHistory,
      )
      replyText.value = ''
      currentFiles.value = [] // 发送成功后清空附件
    })
    .catch((err) => {
      console.error('发送邮件失败:', err)
      ElMessage.error('发送邮件失败')
    })
}

const useReplyDraft = () => {
  if (currentMail.value && currentMail.value.reply_draft) {
    replyText.value = currentMail.value.reply_draft
  }
}

const handleMailClick = (mail) => {
  currentMail.value = mail
}

const getMailPriorityLevel = (mail) => {
  if (!mail) return '低'
  if (mail.importance_level) return mail.importance_level
  if (mail.priorityName) return mail.priorityName

  const rawPriority = mail.priority || mail.importance?.result?.priority
  const priorityMap = {
    High: '高',
    Medium: '中',
    Low: '低',
    1: '高',
    2: '中',
    3: '低',
  }
  return priorityMap[rawPriority] || '低'
}

const getMailTime = (mail) => {
  return mail?.mail_content?.received_time || mail?.process_time || ''
}

const getMailHtmlContent = (mail) => {
  return mail?.mail_content?.html_body || ''
}

const parseReplyHistory = (mail) => {
  if (!mail) return []

  if (Array.isArray(mail.reply_history)) {
    return mail.reply_history
  }

  if (typeof mail.reply_history === 'string' && mail.reply_history.trim()) {
    try {
      const parsed = JSON.parse(mail.reply_history)
      if (Array.isArray(parsed)) {
        return parsed
      }
    } catch {
      // Ignored
    }
  }

  if (mail.reply_content) {
    return [
      {
        reply_content: mail.reply_content,
        reply_time: mail.reply_time || mail.replyTime || '',
      },
    ]
  }

  if (typeof mail.reply_history === 'string' && mail.reply_history.trim()) {
    return [
      {
        reply_content: mail.reply_history,
        reply_time: mail.reply_time || mail.replyTime || '',
      },
    ]
  }

  return []
}

const shouldRenderHtml = (mail) => {
  const htmlBody = getMailHtmlContent(mail)
  if (htmlBody) return true

  const body = mail?.mail_content?.body || ''
  return /<\/?[a-z][\s\S]*>/i.test(body)
}

// 格式化时间显示
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  const now = new Date()
  // 判断是否是今天
  const isToday = date.toDateString() === now.toDateString()
  // 判断是否是今年
  const isThisYear = date.getFullYear() === now.getFullYear()
  const pad = (n) => n.toString().padStart(2, '0')
  if (isToday) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  } else if (isThisYear) {
    return `${date.getMonth() + 1}月${date.getDate()}日`
  } else {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }
}

// 格式化完整时间显示
const formatFullTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  const pad = (n) => n.toString().padStart(2, '0')
  return `${date.getFullYear()}年${pad(date.getMonth() + 1)}月${pad(date.getDate())}日 ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const handleFilterCommand = (command) => {
  currentFilter.value = command
  // 切换分类时重新获取第一页数据
  console.log('当前选择的分类:', command)
  getQueryMailResults(1)
}

const normalizeMailResponse = (res) => {
  const payload = res?.data ?? res

  let list = Array.isArray(payload) ? payload : Array.isArray(payload?.list) ? payload.list : []

  // 统一数据结构，确保一定有 mail_content 字段
  list = list.map((item) => {
    if (!item.mail_content) {
      return {
        ...item,
        mail_content: {
          subject: item.subject || '无主题',
          sender: item.sender || '未知',
          body: item.taskDescription || item.body || item.content || '',
          received_time: item.sentTime || '',
          to: [],
          cc: [],
        },
      }
    }
    return item
  })

  const total = payload?.total ?? list.length
  const totalPages =
    payload?.total_pages ??
    res?.pagination?.total_pages ??
    (list.length > 0 ? Math.max(1, Math.ceil(total / list.length)) : 1)

  return {
    list,
    total,
    totalPages,
    stats: payload?.stats || res?.stats || {},
  }
}

// 获取邮件以及下滑触底加载更多
const getQueryMailResults = (page = 1) => {
  if (isLoadingMore.value) return
  isLoadingMore.value = true

  let apiToCall
  const type = route.query.type
  if (type === 'ai') {
    apiToCall = apiQueryAIProcessedEmails
    currentModuleName.value = 'AI 已处理'
  } else if (type === 'manual') {
    apiToCall = apiQueryManualProcessEmails
    currentModuleName.value = '待人工处理'
  } else if (type === 'high' || currentFilter.value === 'high') {
    apiToCall = apiQueryHighPriorityEmails
    currentModuleName.value = '重点关注'
  } else if (type === 'other') {
    apiToCall = apiTaskTrackingEmails
    currentModuleName.value = '任务追踪'
  } else {
    apiToCall = apiQueryMailResults
    currentModuleName.value = '全部邮件'
  }

  const queryParams = { userId: Number(userId), page }
  if (
    type === 'other' &&
    currentFilter.value !== 'all' &&
    currentFilter.value.startsWith('category_')
  ) {
    const cat = currentFilter.value.replace('category_', '')
    queryParams.category = cat + '/%'
  }

  apiToCall(queryParams)
    .then((res) => {
      const normalized = normalizeMailResponse(res)
      let responseData = normalized.list

      // 前端模拟优先级或分类筛选
      if (currentFilter.value !== 'all') {
        if (currentFilter.value.startsWith('category_')) {
          // 后端已做分类过滤，这里可以不再做前端过滤，但为了兼容保留也可
          // const cat = currentFilter.value.replace('category_', '')
          // responseData = responseData.filter(
          //   (item) => item.category && item.category.includes(cat)
          // )
        } else {
          const levelMap = { high: '高', medium: '中', low: '低' }
          // 如果 levelMap 中不存在，说明可能是直接传入的中文名或其他不可预期值，做下兼容
          const targetLevel = levelMap[currentFilter.value] || currentFilter.value
          responseData = responseData.filter((item) => getMailPriorityLevel(item) === targetLevel)
        }
      }

      if (page === 1) {
        mailList.value = responseData
        if (responseData && responseData.length > 0) {
          currentMail.value = responseData[0]
        } else {
          currentMail.value = null
        }
      } else {
        // 加载更多，追加数据
        mailList.value = [...mailList.value, ...responseData]
      }

      // 更新分页状态
      currentPage.value = page
      totalPages.value = normalized.totalPages
    })
    .catch((err) => {
      console.error('查询邮件结果失败:', err)
    })
    .finally(() => {
      isLoadingMore.value = false
    })
}

const handleScroll = (e) => {
  const { scrollTop, clientHeight, scrollHeight } = e.target
  // 当滚动到距离底部小于 20px 时触发加载下一页
  if (scrollTop + clientHeight >= scrollHeight - 20) {
    if (!isLoadingMore.value && currentPage.value < totalPages.value) {
      getQueryMailResults(currentPage.value + 1)
    }
  }
}

onMounted(async () => {
  if (route.query.filter) {
    currentFilter.value = route.query.filter
  }
  await fetchEnums()
  getQueryMailResults(1)
})

watch(
  () => [route.query.type, route.query.filter],
  () => {
    if (route.query.filter) {
      currentFilter.value = route.query.filter
    } else {
      currentFilter.value = 'all'
    }
    getQueryMailResults(1)
  },
  { deep: true },
)
</script>

<style scoped>
.inbox-page {
  display: flex;
  height: calc(100vh - 144px);
  gap: 24px;
}

.mail-sidebar {
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex-shrink: 0;
}

.search-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-input {
  flex: 1;
  --el-input-bg-color: white;
  --el-input-border-radius: 20px;
  --el-input-border-color: #e2e8f0;
}

.filter-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #0f172a;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.mail-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding-bottom: 24px;
}

.mail-list::-webkit-scrollbar {
  width: 0px;
}

.mail-item {
  background: white;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  gap: 16px;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease;
}

.mail-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.05);
}

.mail-item.active {
  background: #4f46e5;
  color: white;
}

.mail-item.active .sender {
  color: white;
}

.mail-item.active .time {
  color: rgba(255, 255, 255, 0.8);
}

.mail-item.active .preview {
  color: rgba(255, 255, 255, 0.9);
}

.loading-more {
  text-align: center;
  font-size: 13px;
  color: #94a3b8;
  padding: 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.no-more {
  text-align: center;
  font-size: 12px;
  color: #cbd5e1;
  padding: 0 0 16px;
}

.mail-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.mail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.sender {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.time {
  font-size: 12px;
  color: #94a3b8;
  flex-shrink: 0;
}

.preview {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mail-detail {
  flex: 1;
  background: white;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.detail-header {
  padding: 32px 32px 24px;
  display: flex;
  gap: 20px;
  align-items: center;
  border-bottom: 1px solid #f1f5f9;
}

.header-main {
  flex: 1;
}

.header-main h2 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
}

.tags {
  display: flex;
  gap: 8px;
}

.custom-tag {
  border-radius: 6px;
  font-weight: 600;
  padding: 0 12px;
}

.importance-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-top: 4px;
  cursor: pointer;
}

.importance-dot.high {
  background-color: #ef4444;
}

.importance-dot.medium {
  background-color: #f59e0b;
}

.importance-dot.low {
  background-color: #94a3b8;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #94a3b8;
}

.date {
  font-size: 14px;
  font-weight: 500;
}

.star-icon {
  color: #fbbf24;
  cursor: pointer;
  font-size: 20px;
}

.more-icon {
  cursor: pointer;
  font-size: 20px;
}

.mail-body {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  font-size: 15px;
  color: #4b5563;
  line-height: 1.8;
}

.mail-body p {
  margin-top: 0;
  margin-bottom: 16px;
}

.ai-suggestion-section {
  margin: 32px 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px dashed #cbd5e1;
}

.reply-history-section {
  margin: 32px 24px;
  padding: 20px;
  background: #f0fdf4;
  border-radius: 16px;
  border: 1px solid #bbf7d0;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.03);
}

.history-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #10b981;
  font-weight: 700;
  font-size: 15px;
  margin-bottom: 16px;
  border-bottom: 1px solid #dcfce7;
  padding-bottom: 10px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  background: white;
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid #e8f5e9;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease;
}

.history-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.04);
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.sender-tag {
  background: #dcfce7;
  color: #15803d;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
}

.reply-time {
  font-size: 12px;
  color: #94a3b8;
}

.history-content {
  font-size: 14px;
  line-height: 1.6;
  color: #0f172a;
  white-space: pre-wrap;
}

.suggestion-header {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4f46e5;
  font-weight: 600;
  margin-bottom: 12px;
}

.suggestion-content {
  font-size: 14px;
  line-height: 1.6;
  color: #475569;
  margin-bottom: 12px;
  white-space: pre-wrap;
}

.suggestion-actions {
  display: flex;
  justify-content: flex-end;
}

.image-gallery {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  height: 360px;
}

.col-left {
  flex: 1;
  border-radius: 16px;
  overflow: hidden;
}

.col-left img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.col-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.img-wide {
  width: 100%;
  height: 172px;
  object-fit: cover;
  border-radius: 16px;
}

.row-bottom {
  display: flex;
  gap: 16px;
  flex: 1;
}

.row-bottom img {
  flex: 1;
  width: 0;
  height: 100%;
  object-fit: cover;
  border-radius: 16px;
}

.reply-section {
  padding: 24px 32px;
  background: #f8fafc;
  border-top: 1px solid #f1f5f9;
}

.reply-container {
  background: white;
  border-radius: 24px;
  padding: 8px 8px 8px 24px;
  display: flex;
  align-items: flex-end;
  gap: 16px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.reply-input {
  flex: 1;
  --el-input-border-color: transparent;
  --el-input-hover-border-color: transparent;
  --el-input-focus-border-color: transparent;
  --el-input-bg-color: transparent;
}

.reply-input :deep(.el-textarea__inner) {
  box-shadow: none !important;
  padding: 8px 0;
  font-size: 15px;
  resize: none;
  line-height: 1.5;
  background: transparent;
}

.reply-tools {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #94a3b8;
  font-size: 20px;
  padding-bottom: 4px;
}

.reply-container .el-avatar {
  margin-bottom: 4px;
}

.reply-tools .el-icon {
  cursor: pointer;
  transition: color 0.2s;
}

.reply-tools .el-icon:hover {
  color: #4f46e5;
}

.send-btn {
  border-radius: 16px;
  padding: 8px 32px;
  font-weight: 600;
  margin-left: 8px;
  background-color: #4f46e5;
  border-color: #4f46e5;
}

.avatar-badge :deep(.el-badge__content) {
  top: 0px;
  right: 6px;
}

.preview-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

/* 响应式自适应 */
@media screen and (max-width: 992px) {
  .inbox-page {
    flex-direction: column;
    height: auto;
  }

  .mail-sidebar {
    width: 100%;
    max-height: 450px;
  }

  .mail-detail {
    min-height: 600px;
    margin-bottom: 24px;
  }

  .image-gallery {
    flex-direction: column;
    height: auto;
  }

  .col-left,
  .row-bottom img {
    width: 100%;
    border-radius: 12px;
  }

  .img-wide {
    height: 200px;
  }
}

@media screen and (max-width: 768px) {
  .detail-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 20px;
  }

  .header-actions {
    margin-top: 12px;
    align-self: flex-end;
  }

  .mail-body {
    padding: 20px;
  }

  .ai-suggestion-section {
    margin: 20px;
  }

  .reply-section {
    padding: 16px 20px;
  }

  .reply-container {
    flex-wrap: wrap;
  }

  .reply-tools {
    margin-left: 48px;
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
