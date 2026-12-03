import request from '@/utils/request'

export function getTobaccoGrades() {
  return request({
    url: '/api/tobacco-grade',
    method: 'get'
  })
}

export function getTobaccoGrade(id) {
  return request({
    url: `/api/tobacco-grade/${id}`,
    method: 'get'
  })
}

export function addTobaccoGrade(data) {
  return request({
    url: '/api/tobacco-grade',
    method: 'post',
    data
  })
}

export function updateTobaccoGrade(id, data) {
  return request({
    url: `/api/tobacco-grade/${id}`,
    method: 'put',
    data
  })
}

export function deleteTobaccoGrade(id) {
  return request({
    url: `/api/tobacco-grade/${id}`,
    method: 'delete'
  })
}
