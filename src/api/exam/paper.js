import request from '@/utils/request'

// 分页查询试卷
export function getPaperPage(params) {
  return request({
    url: '/api/exam/paper/page',
    method: 'get',
    params
  })
}

// 试卷详情
export function getPaperDetail(id) {
  return request({
    url: `/api/exam/paper/${id}`,
    method: 'get'
  })
}

// 新增试卷
export function addPaper(data) {
  return request({
    url: '/api/exam/paper/save',
    method: 'post',
    data
  })
}

// 修改试卷
export function updatePaper(data) {
  const { id, ...payload } = data
  return request({
    url: `/api/exam/paper/${id}`,
    method: 'put',
    data: payload
  })
}

// 删除试卷
export function deletePaper(id) {
  return request({
    url: `/api/exam/paper/${id}`,
    method: 'delete'
  })
}

// 上传试卷图片
export async function uploadPaperImage(file) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', 'exam-paper')
  const res = await request({
    url: '/api/upload',
    method: 'post',
    data: formData,
    timeout: 0
  })
  const url = res?.data?.url
  if (!url) throw new Error('上传接口未返回图片地址')
  return url
}
