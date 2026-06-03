import request from '@/utils/request'

// 近7天处理统计数据
export function apiGetLast7Days(data = {}) {
  return request({
    url: '/mail_stats_last_7_days',
    method: 'post',
    data,
  })
}

// 获取ai活动日志
export function apiGetActivityLog(data = {}) {
  return request({
    url: '/ai_activity_log',
    method: 'post',
    data,
  })
}
