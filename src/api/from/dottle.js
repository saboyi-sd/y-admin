import request from '@/utils/request'

// 获取列表
export function getRecentDottleData(params) {
    return request({
      url: '/api/dottle/query',
      method: 'get',
      params
    })
  }


  // 保存棚户烟丝列表
export function saveTobaccoInventory(data) {
  return request({
    url: '/api/tobacco-inventory/save',
    method: 'post',
    data
  })
}

// 获取牌号信息
export function getTobaccoAll() {
  return request({
    url: '/api/tobacco-grade/all',
    method: 'get'
  })
}

// 获取列表
export function getBatchList(params) {
  return request({
    url: '/api/dottle/getBatchList',
    method: 'get',
    params
  })
}

// 新增残烟丝接收批次
export function saveDottle(data) {
  return request({
    url: '/api/dottle/save',
    method: 'post',
    data
  })
}

// 修改残烟丝接收批次
export function updateDottle(id, data) {
  return request({
    url: `/api/dottle/${id}`,
    method: 'put',
    data
  })
}

// 删除残烟丝批次及其操作记录
export function deleteDottle(id) {
  return request({
    url: `/api/dottle/${id}`,
    method: 'delete'
  })
}

// 获取列表
export function getOperationList() {
  return request({
    url: '/api/dottle/operation',
    method: 'get'
  })
}

// 获取批次的袋明细列表
export function getBatchBags(batchId) {
  return request({
    url: `/api/dottle/bags/${batchId}`,
    method: 'get'
  })
}

// 按批次号导出残烟丝标识单Word
export function exportDottleWord(batchId) {
  return request({
    url: `/api/dottle/export/${batchId}`,
    method: 'get',
    responseType: 'blob'
  })
}
