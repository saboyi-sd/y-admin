import request from '@/utils/request'

// 分页查询题库
export function getQuestionPage(params) {
  return request({
    url: '/api/exam/question/page',
    method: 'get',
    params
  })
}

// 题库分类
export function getQuestionCategories() {
  return request({
    url: '/api/exam/question/categories',
    method: 'get'
  })
}

// 新增题目
export function addQuestion(data) {
  return request({
    url: '/api/exam/question/save',
    method: 'post',
    data
  })
}

// 修改题目
export function updateQuestion(data) {
  const { id, ...payload } = data
  return request({
    url: `/api/exam/question/${id}`,
    method: 'put',
    data: payload
  })
}

// 删除题目（逻辑删除）
export function deleteQuestion(id) {
  return request({
    url: `/api/exam/question/${id}`,
    method: 'delete'
  })
}
