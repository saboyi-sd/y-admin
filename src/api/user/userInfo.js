import request from '@/utils/request'

// 获取用户列表
export function getUserList(params) {
    return request({
      url: '/api/userInfo/pageByUser',
      method: 'get',
      params
    })
  }

  // 编辑用户
export function updateUser(data) {
  return request({
    url: '/api/userAdmin/update',
    method: 'put',
    data
  })
}

export function addUser(data) {
  return request({
    url: '/api/userAdmin/add',
    method: 'post',
    data
  })
}

export function deleteUsers(userIds) {
  return request({
    url: '/api/userAdmin/batch',
    method: 'delete',
    data: userIds
  })
}

export function getOrgOptions(orgType) {
  return request({
    url: '/api/userAdmin/org/options',
    method: 'get',
    params: { orgType }
  })
}

export function getOrgRoles(orgType) {
  return request({
    url: '/api/userAdmin/org/roles',
    method: 'get',
    params: { orgType }
  })
}

export function getPostOptions() {
  return request({
    url: '/api/userAdmin/post/options',
    method: 'get'
  })
}

// 查询班级成员列表
export function getClassAllUser() {
    return request({
      url: '/api/userInfo/getUserByClass',
      method: 'get',
    })
  }
