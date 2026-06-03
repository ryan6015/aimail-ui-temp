import request from '@/utils/request'

/**
 * 获取 WeKnora 绑定状态
 */
export function apiGetWeknoraStatus() {
  return request({
    url: '/weknora/status',
    method: 'get',
  })
}

/**
 * 获取特定邮箱的同步状态
 * @param {number} mailboxId
 */
export function apiGetMailboxSyncStatus(mailboxId) {
  return request({
    url: '/weknora/mailbox_sync_status',
    method: 'get',
    params: { mailbox_id: mailboxId },
  })
}

/**
 * 触发历史邮件同步
 * @param {number} mailboxId
 */
export function apiSyncWeknoraHistory(mailboxId) {
  return request({
    url: '/weknora/sync_history',
    method: 'post',
    data: { mailbox_id: mailboxId },
  })
}

/**
 * 手动触发 WeKnora 账号同步/激活
 */
export function apiProvisionWeknora() {
  return request({
    url: '/weknora/provision',
    method: 'post',
  })
}

/**
 * 获取 WeKnora SSO 跳转链接
 */
export function apiGetSsoLink() {
  return request({
    url: '/weknora/sso_link',
    method: 'get',
  })
}
