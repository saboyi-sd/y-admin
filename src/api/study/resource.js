import request from '@/utils/request'
export function getResourceList(params) {
  return request({
    url: '/api/learning/resource/page',
    method: 'get',
    params
  })
}

export function getLearningCategories() {
  return request({
    url: '/api/learning/categories',
    method: 'get'
  })
}

export async function addResource(data) {
  return request({
    url: '/api/learning/resource/save',
    method: 'post',
    data
  })
}

export async function updateResource(data) {
  const { id, ...payload } = data
  return request({
    url: `/api/learning/resource/${id}`,
    method: 'put',
    data: payload
  })
}

export async function deleteResource(id) {
  return request({
    url: `/api/learning/resource/delete/${id}`,
    method: 'delete'
  })
}

export async function updateResourceStatus(id, status) {
  return request({
    url: '/api/learning/resource/status',
    method: 'put',
    params: { id, status }
  })
}
