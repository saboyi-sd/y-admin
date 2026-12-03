import request from '@/utils/request'

// 工艺标准管理 API

/**
 * 获取工艺标准列表
 */
export function getStandardList(params = {}) {
  return request({
    url: '/api/brand-process-version/list',
    method: 'get',
    params
  })
}

/**
 * 添加工艺标准
 */
export function addStandard(data) {
  return request({
    url: '/api/brand-process-version/standards',
    method: 'post',
    data
  })
}

/**
 * 更新工艺标准
 */
export function updateStandard(id, data) {
  return request({
    url: `/api/brand-process-version/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除工艺标准
 */
export function deleteStandard(id) {
  return request({
    url: `/api/brand-process-version/${id}`,
    method: 'delete'
  })
}

export function getAllTobaccoGrades() {
  return request({
    url: '/api/tobacco-grade/all',
    method: 'get'
  })
}

/**
 * 添加工艺配置
 */
export function addConfig(data) {
  return request({
    url: '/api/brand-process-config/configs',
    method: 'post',
    data
  })
}

/**
 * 获取工艺配置列表
 */
export function getConfigList(params = {}) {
  return request({
    url: '/api/brand-process-config/list',
    method: 'get',
    params
  })
}