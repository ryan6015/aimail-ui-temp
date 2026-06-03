import request from '@/utils/request'

// 立即获取邮件
export function apiFetchEmail(data = {}) {
  return request({
    url: '/get_emails',
    method: 'post',
    data,
  })
}

// 查询AI处理后的邮件
export function apiQueryAIProcessedEmails(data = {}) {
  return request({
    url: '/query_ai_processed_mails',
    method: 'post',
    data,
  })
}

// 查询待人工处理的邮件
export function apiQueryManualProcessEmails(data = {}) {
  return request({
    url: '/query_manual_process_mails',
    method: 'post',
    data,
  })
}

// 查询重点关注高优先级的邮件
export function apiQueryHighPriorityEmails(data = {}) {
  return request({
    url: '/query_high_priority_mails',
    method: 'post',
    data,
  })
}

// 查询其他处理状态的邮件
export function apiQueryOtherProcessEmails(data = {}) {
  return request({
    url: '/query_task_tracking',
    method: 'post',
    data,
  })
}

// 查询任务追踪邮件
export function apiTaskTrackingEmails(data = {}) {
  return request({
    url: '/query_other_process_mails',
    method: 'post',
    data,
  })
}

// 查询邮件结果
export function apiQueryMailResults(data = {}) {
  return request({
    url: '/query_mail_results',
    method: 'post',
    data,
  })
}

// 发送邮件接口
export function apiSendReply(data = {}) {
  return request({
    url: '/send_reply',
    method: 'post',
    data,
  })
}

// 切换自动回复开关
export function apiToggleAutoReply(data = {}) {
  return request({
    url: '/toggle_auto_reply',
    method: 'post',
    data,
  })
}

// 删除邮箱接口
export function apiDeleteMail(data = {}) {
  return request({
    url: '/delete_mail',
    method: 'post',
    data,
  })
}
