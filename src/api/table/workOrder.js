import request from '@/utils/request'

export function getWorkOrderPage(params) {
  return request({
    url: '/api/admin/work-orders',
    method: 'get',
    params
  })
}

export function getWorkOrderDetail(id) {
  return request({
    url: `/api/admin/work-orders/${id}`,
    method: 'get'
  })
}

export function createWorkOrder(data) {
  return request({
    url: '/api/admin/work-orders',
    method: 'post',
    data
  })
}

export function updateWorkOrder(id, data) {
  return request({
    url: `/api/admin/work-orders/${id}`,
    method: 'put',
    data
  })
}

export function deleteWorkOrder(id) {
  return request({
    url: `/api/admin/work-orders/${id}`,
    method: 'delete'
  })
}
