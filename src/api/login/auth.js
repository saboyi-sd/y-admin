import request from '@/utils/request'

export function login(data) {
    return request({
      url: '/api/userInfo/login', // 替换为你的实际登录接口
      method: 'post',
      data
    })
  }