import request from '@/utils/request'

// 获取列表
export function getRecentTwentyDaysData() {
    return request({
      url: '/api/tobacco-inventory/recent-twenty-days',
      method: 'get'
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

// 更新膨化烟丝记录
export function updateTobaccoInventory(id, data) {
  return request({
    url: `/api/tobacco-inventory/${id}`,
    method: 'put',
    data
  })
}

// 删除膨化烟丝记录
export function deleteTobaccoInventory(id) {
  return request({
    url: `/api/tobacco-inventory/${id}`,
    method: 'delete'
  })
}
