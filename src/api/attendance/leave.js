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
    url: `/api/leave/${id}`,
    method: 'get'
  })
}

// 提交请假申请
export const submitLeaveApplication = (data) => {
  return request({
    url: '/api/leave',
    method: 'post',
    data
  })
}

// 审批请假申请
export const approveLeaveApplication = (id, data) => {
  return request({
    url: `/attendance/leave/${id}/approve`,
    method: 'put',
    data
  })
}

// 删除请假申请
export const deleteLeaveApplication = (id) => {
  return request({
    url: `/attendance/leave/${id}`,
    method: 'delete'
  })
}