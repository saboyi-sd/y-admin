import request from '@/utils/request'

export function getPromotionPage(params) {
  return request({
    url: '/api/notice/promotion/page',
    method: 'get',
    params
  })
}

export function getPromotionDetail(id) {
  return request({
    url: `/api/notice/promotion/${id}`,
    method: 'get'
  })
}

export function createPromotion(data) {
  return request({
    url: '/api/notice/promotion',
    method: 'post',
    data
  })
}

export function updatePromotion(id, data) {
  return request({
    url: `/api/notice/promotion/${id}`,
    method: 'put',
    data
  })
}

export function updatePromotionBanner(id, isBanner) {
  return request({
    url: `/api/notice/promotion/${id}/banner`,
    method: 'put',
    data: { isBanner }
  })
}

export function deletePromotion(id) {
  return request({
    url: `/api/notice/promotion/${id}`,
    method: 'delete'
  })
}
