import request from '@/utils/request'

export function getBoxSkinRecords(params) {
  return request({
    url: '/api/recordBox/settlement',
    method: 'get',
    params
  })
}

export function getBoxSkinRecordDetail(id) {
  return request({
    url: `/api/recordBox/settlement/${id}`,
    method: 'get'
  })
}

export function getPreviousBoxSkinBalance(params) {
  return request({
    url: '/api/recordBox/settlement/previous',
    method: 'get',
    params
  })
}

export function addBoxSkinRecord(data) {
  return request({
    url: '/api/recordBox/settlement',
    method: 'post',
    data
  })
}

export function updateBoxSkinRecord(id, data) {
  return request({
    url: `/api/recordBox/settlement/${id}`,
    method: 'put',
    data
  })
}

export function deleteBoxSkinRecord(id) {
  return request({
    url: `/api/recordBox/settlement/${id}`,
    method: 'delete'
  })
}
