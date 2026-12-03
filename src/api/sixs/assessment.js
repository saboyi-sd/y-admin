import request from '@/utils/request'

/**
 * 保存考核记录
 */
export function saveAssessment(data) {
  return request({
    url: '/api/assessment/save',
    method: 'post',
    data
  })
}

/**
 * 导出工艺违纪 Word
 */
export function exportProcessWord(data) {
  return request({
    url: '/api/assessment/export/process',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

/**
 * 保存考核记录
 */
export function getRulePage(params) {
  return request({
    url: '/api/assessment/rule/list',
    method: 'get',
    params
  })
}


/**
 * 导出6S任务Excel
 * @param {Object} params 查询参数（可选）
 */
export function exportRuleExcel(params) {
  return request({
    url: '/api/assessment/rule/export',
    method: 'get',
    responseType: 'blob',
    params
  })
}


/**
 * 导入任务Excel
 * @param {File} file Excel文件
 * @param {string} ruleType 规则类型
 */
export function importRuleExcel(formData) {
  console.log(formData)
  return request({
    url: '/api/assessment/rule/import',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function matchAssessmentRule(params) {
  return request({
    url: '/api/assessment/rule/match',
    method: 'get',
    params
  })
}


// 获取考核统计数据
export function getDashboardStats(params) {
  return request({
    url: '/api/assessment/dashboard/stats',
    method: 'get',
    params
  })
}

// 获取考核类型分布
export function getTypeDistribution(params) {
  return request({
    url: '/api/assessment/charts/type-distribution',
    method: 'get',
    params
  })
}

// 获取班次分析数据
export function getShiftAnalysis(params) {
  return request({
    url: '/api/assessment/charts/shift-analysis',
    method: 'get',
    params
  })
}



