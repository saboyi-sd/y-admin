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
    url: '/api/assessment/export/site',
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


export function matchAssessmentRule(params) {
  return request({
    url: '/api/assessment/rule/match',
    method: 'get',
    params
  })
}


