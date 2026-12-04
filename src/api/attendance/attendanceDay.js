import request from '@/utils/request'

export const getAttendanceTeams = () => {
  return request({
    url: '/api/attendance/teams',
    method: 'get'
  })
}

export const getAttendanceMembers = (teamId) => {
  return request({
    url: '/api/attendance/members',
    method: 'get',
    params: { teamId }
  })
}

export const getAttendanceMemberAssignments = (teamId) => {
  return request({
    url: '/api/attendance/member-assignments',
    method: 'get',
    params: { teamId }
  })
}

export const getAttendanceDays = (params) => {
  return request({
    url: '/api/attendance/days',
    method: 'get',
    params
  })
}

export const saveAttendanceDays = (data) => {
  return request({
    url: '/api/attendance/days/batch',
    method: 'post',
    data
  })
}

export const updateAttendanceDay = (id, data) => {
  return request({
    url: `/api/attendance/days/${id}`,
    method: 'put',
    data
  })
}

export const getAttendanceEvents = (params) => {
  return request({
    url: '/api/attendance/events',
    method: 'get',
    params
  })
}

export const createAttendanceEvent = (data) => {
  return request({
    url: '/api/attendance/events',
    method: 'post',
    data
  })
}

export const createAttendanceEventsBatch = (data) => {
  return request({
    url: '/api/attendance/events/batch',
    method: 'post',
    data
  })
}

export const updateAttendanceEvent = (id, data) => {
  return request({
    url: `/api/attendance/events/${id}`,
    method: 'put',
    data
  })
}

export const voidAttendanceEvent = (id) => {
  return request({
    url: `/api/attendance/events/${id}/void`,
    method: 'post'
  })
}

export const getAttendanceSummary = (params) => {
  return request({
    url: '/api/attendance/summary',
    method: 'get',
    params
  })
}

export const exportAttendanceMonth = (params) => {
  return request({
    url: '/api/attendance/export/month',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
