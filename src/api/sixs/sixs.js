import request from '@/utils/request'

// 保存新任务
export function saveSixsTask(data) {
  return request({
    url: '/api/sixs/templates/save',
    method: 'post',
    data
  })
}

// 更新已有任务
export function updateSixsTask(data) {
  console.log('Updating Sixs Task with data:', data)
  return request({
    url: '/api/sixs/templates/update',
    method: 'put',
    data
  })
}

// 删除任务（按 id）
export function deleteSixsTask(id) {
  return request({
    url: `/api/sixs/templates/delete/${id}`,
    method: 'delete'
  })
}

// 查询任务列表（可传分页/筛选参数）
export function querySixsTasks(params) {
  return request({
    url: '/api/sixs/templates/getAll',
    method: 'get',
    params
  })
}

/**
 * 导入6S任务Excel
 * @param {File} file Excel文件
 * @param {boolean} clearAll 是否清空全部后导入
 */
export function importSixsExcel(file, clearAll = false) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('clearAll', clearAll)
  return request({
    url: '/api/sixs/templates/import',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/**
 * 导出6S任务Excel
 * @param {Object} params 查询参数（可选）
 */
export function exportSixsExcel() {
  return request({
    url: '/api/sixs/templates/export',
    method: 'get',
    responseType: 'blob'
  })
}
