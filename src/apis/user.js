import request from '@/utils/request'

// 注册用户
export function apiRegisterUser(data = {}) {
  return request({
    url: '/userinfo_add',
    method: 'post',
    data,
  })
}

// 用户登录
export function apiLoginUser(data = {}) {
  return request({
    url: '/user/login',
    method: 'post',
    data,
  })
}

// 用户同意隐私协议
export function apiAgreePrivacy(data = {}) {
  return request({
    url: '/user/agree_protocol',
    method: 'post',
    data,
  })
}

// 修改用户信息 (密码/手机号)
export function apiUpdateUserInfo(data = {}) {
  return request({
    url: '/user/settings',
    method: 'post',
    data,
  })
}

// 协议内容
export function apiGetProtocolContent() {
  return request({
    url: '/user/protocol_content',
    method: 'get',
  })
}

export function apiGetUserEnums() {
  return request({
    url: '/user/enums',
    method: 'get',
  })
}

// 获取系统信息 (版本号等)
export function apiGetSysInfo() {
  return request({
    url: '/sys/info',
    method: 'get',
  })
}
