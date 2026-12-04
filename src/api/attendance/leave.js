// src/api/attendance/leave.js

import request from '@/utils/request'

// 获取请假申请列表
export const getLeaveApplications = (params) => {
  return request({
    url: '/api/leave/list',
    method: 'get',
    params
  })
}

// 获取单个请假申请详情
export const getLeaveApplicationDetail = (id) => {
  return request({
    url: '/api/leave/detail',
    method: 'get',
    params: { id }
  })
}

// 提交请假申请
export const submitLeaveApplication = (data) => {
  return request({
    url: '/api/leave/apply',
    method: 'post',
    data
  })
}

// 审批请假申请
export const approveGroupLeave = (id, data) => {
  return request({
    url: `/api/leave/${id}/group-approve`,
    method: 'post',
    data
  })
}

export const approveDeptLeave = (id, data) => {
  return request({
    url: `/api/leave/${id}/dept-approve`,
    method: 'post',
    data
  })
}

export const downloadLeaveWord = (id) => {
  return request({
    url: `/api/leave/${id}/export-word`,
    method: 'get',
    responseType: 'blob'
  })
}
