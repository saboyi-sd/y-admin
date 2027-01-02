import request from '@/utils/request'

// 分页查询回退烟丝记录
export function getReturnTobaccoPage(params) {
  return request({
    url: '/api/return-tobacco/page',
    method: 'get',
    params
  })
}

// 记录详情（含箱子明细）
export function getReturnTobaccoDetail(id) {
  return request({
    url: `/api/return-tobacco/${id}`,
    method: 'get'
  })
}

// 删除记录
export function deleteReturnTobacco(id) {
  return request({
    url: `/api/return-tobacco/${id}`,
    method: 'delete'
  })
}

// 牌号列表
export function getTobaccoAll() {
  return request({
    url: '/api/tobacco-grade/all',
    method: 'get'
  })
}
