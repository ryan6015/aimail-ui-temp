import request from '@/utils/request'

// 新增监控邮箱配置
export function apiAddConfig(data = {}) {
  return request({
    url: '/config_add',
    method: 'post',
    data,
  })
}

// 查询监控邮箱配置
export function apiQueryConfig(data = {}) {
  return request({
    url: '/config_query',
    method: 'post',
    data,
  })
}

// 编辑监控邮箱配置
export function apiEditConfig(data = {}) {
  return request({
    url: '/config_update',
    method: 'post',
    data,
  })
}

// 删除监控邮箱配置
export function apiDeleteConfig(data = {}) {
  return request({
    url: '/config_delete',
    method: 'post',
    data,
  })
}

// 查询用户信息
export function apiUserinfoQuery(data = {}) {
  return request({
    url: '/userinfo_query',
    method: 'post',
    data,
  })
}
