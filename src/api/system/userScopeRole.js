import request from '@/utils/request'

export function getScopeRoles() {
  return request({
    url: '/api/admin/user-scope-roles',
    method: 'get'
  })
}

export function getScopeOptions() {
  return request({
    url: '/api/admin/user-scope-roles/options',
    method: 'get'
  })
}

export function saveScopeRole(data) {
  return request({
    url: '/api/admin/user-scope-roles',
    method: 'post',
    data
  })
}

export function deleteScopeRole(id) {
  return request({
    url: `/api/admin/user-scope-roles/${id}`,
    method: 'delete'
  })
}
