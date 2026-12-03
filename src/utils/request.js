// src/utils/request.js
import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const request = axios.create({
  //baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8081',
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 5000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    /**
     * 🔥 关键：如果是文件流（blob），直接返回 response
     * 不做任何 code 判断
     */
    if (response.config.responseType === 'blob') {
      return response
    }

    const res = response.data

    // 如果自定义代码不是200，则判断为错误
    if (typeof res.code !== 'undefined' && res.code !== 200) {
      ElMessage.error(res.msg || res.message || '请求失败')

      // token 异常处理
      if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
        ElMessage.confirm('登录状态已过期，请重新登录', '确认登录', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          localStorage.removeItem('token')
          router.replace('/login')
        })
      }
      return Promise.reject(new Error(res.msg || res.message || '请求失败'))
    }

    // ✅ 正常业务请求，返回 res
    return res
  },
  error => {
    const { response } = error
    if (response && response.status) {
      switch (response.status) {
        case 400:
          error.message = '请求错误'
          break
        case 401:
          error.message = '未授权，请登录'
          localStorage.removeItem('token')
          router.replace('/login')
          break
        case 403:
          error.message = '拒绝访问'
          break
        case 404:
          error.message = `请求地址出错: ${response.config.url}`
          break
        case 408:
          error.message = '请求超时'
          break
        case 500:
          error.message = '服务器内部错误'
          break
        default:
          error.message = `连接错误 ${response.status}`
      }
    } else {
      error.message = '网络异常，请检查网络连接'
    }
    ElMessage.error(error.message)
    return Promise.reject(error)
  }
)

export default request
