import request from '@/utils/request'

// 生成月度排班
export function generateMonthlySchedule(month) {
  return request({
    url: '/api/schedule/generate-monthly',
    method: 'post',
    params: { month }
  })
}

// 更新剩余排班
export function updateRemainingSchedule(data) {
  return request({
    url: '/api/schedule/update-remaining',
    method: 'post',
    data
  })
}

// 获取月度排班
export function getScheduleByMonth(month) {
  return request({
    url: `/api/schedule/month/${month}`,
    method: 'get'
  })
}

// 手动调整单天排班
export function manualAdjust(data) {
  return request({
    url: '/api/schedule/daily',
    method: 'put',
    data
  })
}

// 批量保存排班
export function saveScheduleBatch(data) {
  return request({
    url: '/api/schedule/batch',
    method: 'post',
    data
  })
}
