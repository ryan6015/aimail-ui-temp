import axios from 'axios'

const service = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 300000,
})

service.interceptors.request.use(
  (config) => {
    // 所需请求头功能位
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`

      config.headers['token'] = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

service.interceptors.response.use(
  (response) => {
    const res = response.data

    const isBusinessFail =
      res?.success === false ||
      res?.status === 'fail' ||
      (typeof res?.code === 'number' && res.code !== 200)

    if (isBusinessFail) {
      const message = res?.msg || res?.message || res?.error || '请求失败'
      return Promise.reject(new Error(message))
    } else {
      return res
    }
  },
  (error) => {
    const res = error?.response?.data
    const message = res?.msg || res?.message || res?.error || error?.message || '请求失败'

    return Promise.reject(new Error(message))
  },
)

export default service
