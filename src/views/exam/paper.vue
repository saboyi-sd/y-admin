<template>
  <div class="paper-container">
    <!-- 查询区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="query" class="flex flex-wrap items-center gap-4">
        <el-form-item label="等级" class="!mb-0 !mr-0">
          <el-select v-model="query.level" placeholder="全部等级" clearable style="width: 150px">
            <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" class="!mb-0 !mr-0">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px">
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <div class="flex items-center gap-2">
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon class="mr-1"><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </el-form>
    </el-card>

    <!-- 操作区域 -->
    <el-card class="action-card" shadow="never">
      <div class="action-buttons">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增试卷
        </el-button>
        <span class="total-tip">共 {{ total }} 张试卷</span>
      </div>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="list" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="level" label="等级" width="90">
          <template #default="{ row }">{{ levelLabel(row.level) }}</template>
        </el-table-column>
        <el-table-column prop="title" label="试卷名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="paperType" label="作答方式" width="140">
          <template #default="{ row }">
            <el-tag :type="row.paperType === 'IMAGE' ? 'warning' : 'primary'" effect="light">
              {{ row.paperType === 'IMAGE' ? '试卷图片' : '题库逐题组卷' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="questionCount" label="题量" width="90">
          <template #default="{ row }">{{ row.questionCount || 0 }} 道</template>
        </el-table-column>
        <el-table-column prop="passScore" label="合格分" width="90" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="等级" prop="level">
          <el-radio-group v-model="form.level" @change="loadLevelQuestionCount">
            <el-radio-button v-for="item in levelOptions" :key="item.value" :label="item.value">
              {{ item.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="试卷名称" prop="title">
          <el-input v-model="form.title" placeholder="如：一级考试" maxlength="50" />
        </el-form-item>
        <el-form-item label="作答方式" prop="paperType">
          <el-radio-group v-model="form.paperType">
            <el-radio label="QUESTION">题库逐题组卷</el-radio>
            <el-radio label="IMAGE">试卷图片</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 题库逐题组卷 -->
        <el-form-item v-if="form.paperType === 'QUESTION'" label="组卷说明">
          <div class="question-tip">
            <span>当前{{ levelLabel(form.level) }}题库共 </span>
            <b>{{ levelQuestionCount }}</b>
            <span> 道题，App 端逐题作答、交卷后自动算分。</span>
          </div>
        </el-form-item>

        <!-- 试卷图片 -->
        <template v-else>
          <el-form-item label="试卷图片" prop="imageUrl">
            <div class="paper-upload">
              <el-upload
                action="#"
                :show-file-list="false"
                :http-request="handleUploadImage"
                accept="image/*"
              >
                <img v-if="form.imageUrl" :src="form.imageUrl" class="paper-preview" />
                <div v-else class="paper-upload-box">
                  <el-icon><Plus /></el-icon>
                  <span>上传试卷图片</span>
                </div>
              </el-upload>
              <div class="upload-tip">支持 jpg / png，建议竖版长图，上传后 App 端可点击放大查看</div>
            </div>
          </el-form-item>
          <el-form-item label="题目数量" prop="questionCount">
            <el-input-number v-model="form.questionCount" :min="1" :max="100" @change="syncAnswerRows" />
            <span class="form-tip">修改数量会自动调整下方答案行</span>
          </el-form-item>
          <el-form-item label="题目设置" prop="answerKey">
            <div class="answer-board">
              <div v-for="row in answerRows" :key="row.no" class="answer-row">
                <span class="answer-no">第 {{ row.no }} 题</span>
                <div class="answer-right">
                  <el-radio-group v-model="row.type" size="small" @change="onTypeChange(row)">
                    <el-radio-button label="CHOICE">选择题</el-radio-button>
                    <el-radio-button label="ESSAY">简答题</el-radio-button>
                  </el-radio-group>

                  <!-- 选择题：答案选填 -->
                  <el-radio-group
                    v-if="row.type === 'CHOICE'"
                    v-model="row.answer"
                    size="small"
                    class="answer-choices"
                  >
                    <el-radio-button label="A">A</el-radio-button>
                    <el-radio-button label="B">B</el-radio-button>
                    <el-radio-button label="C">C</el-radio-button>
                    <el-radio-button label="D">D</el-radio-button>
                  </el-radio-group>

                  <!-- 简答题：参考答案选填，可输入文字或拍照/上传图片 -->
                  <div v-else class="essay-answer">
                    <el-input
                      v-model="row.text"
                      size="small"
                      placeholder="参考答案（可不填）"
                      class="essay-input"
                    />
                    <el-upload
                      action="#"
                      :show-file-list="false"
                      :http-request="(option) => handleUploadAnswerImage(row, option)"
                      accept="image/*"
                    >
                      <el-button size="small">拍照/上传</el-button>
                    </el-upload>
                    <template v-if="row.imageUrl">
                      <el-image
                        :src="row.imageUrl"
                        :preview-src-list="[row.imageUrl]"
                        preview-teleported
                        fit="cover"
                        class="essay-image"
                      />
                      <el-button link type="danger" size="small" @click="row.imageUrl = ''">移除</el-button>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>
        </template>

        <el-form-item label="合格分">
          <el-input-number v-model="form.passScore" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getPaperPage,
  addPaper,
  updatePaper,
  deletePaper,
  uploadPaperImage
} from '@/api/exam/paper'
import { getQuestionPage } from '@/api/exam/question'

const levelOptions = [
  { label: '一级', value: 1 },
  { label: '二级', value: 2 },
  { label: '三级', value: 3 },
  { label: '四级', value: 4 },
  { label: '五级', value: 5 }
]

const levelLabel = (val) => {
  const item = levelOptions.find((opt) => opt.value === val)
  return item ? item.label : '-'
}

const query = reactive({
  level: '',
  status: '',
  pageNum: 1,
  pageSize: 10
})

const list = ref([])
const total = ref(0)
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()
const submitting = ref(false)
const levelQuestionCount = ref(0)
const answerRows = ref([])

const defaultForm = () => ({
  id: '',
  level: 1,
  title: '一级考试',
  paperType: 'QUESTION',
  imageUrl: '',
  questionCount: 8,
  passScore: 60,
  status: 1
})

const form = reactive(defaultForm())

const rules = {
  level: [{ required: true, message: '请选择等级', trigger: 'change' }],
  title: [{ required: true, message: '请输入试卷名称', trigger: 'blur' }],
  paperType: [{ required: true, message: '请选择作答方式', trigger: 'change' }],
  imageUrl: [
    {
      validator: (rule, value, callback) => {
        if (form.paperType === 'IMAGE' && !value) {
          callback(new Error('请上传试卷图片'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getPaperPage(query)
    list.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const loadLevelQuestionCount = async (level) => {
  levelQuestionCount.value = 0
  if (!level) return
  try {
    const res = await getQuestionPage({ level, pageNum: 1, pageSize: 1 })
    levelQuestionCount.value = res.data?.total || 0
  } catch (e) {
    levelQuestionCount.value = 0
  }
}

const syncAnswerRows = () => {
  const count = Number(form.questionCount) || 0
  const rows = []
  for (let no = 1; no <= count; no += 1) {
    const exist = answerRows.value.find((row) => row.no === no)
    rows.push(exist ? { ...exist, no } : { no, type: 'CHOICE', answer: '', text: '', imageUrl: '' })
  }
  answerRows.value = rows
}

// 切换题型时清空不匹配的答案内容
const onTypeChange = (row) => {
  if (row.type === 'CHOICE') {
    row.text = ''
    row.imageUrl = ''
  } else {
    row.answer = ''
  }
}

// 简答题参考答案上传图片（支持拍照）
const handleUploadAnswerImage = async (row, { file, onSuccess, onError }) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (file.size > 20 * 1024 * 1024) {
    ElMessage.warning('图片不能超过 20MB')
    return
  }
  try {
    row.imageUrl = await uploadPaperImage(file)
    onSuccess?.(row.imageUrl)
  } catch (error) {
    ElMessage.error(error.message || '图片上传失败')
    onError?.(error)
  }
}

const handleSearch = () => {
  query.pageNum = 1
  fetchData()
}

const handleReset = () => {
  query.level = ''
  query.status = ''
  query.pageNum = 1
  fetchData()
}

const resetForm = () => {
  Object.assign(form, defaultForm())
  answerRows.value = []
  levelQuestionCount.value = 0
}

const handleAdd = () => {
  resetForm()
  syncAnswerRows()
  loadLevelQuestionCount(form.level)
  dialogTitle.value = '新增试卷'
  dialogVisible.value = true
}

const parseAnswerKey = (answerKey) => {
  const map = {}
  String(answerKey || '')
    .split(/[,;\n]/)
    .forEach((part) => {
      const text = part.trim()
      if (!text) return
      const split = text.indexOf(':') >= 0 ? text.indexOf(':') : text.indexOf('：')
      if (split <= 0) return
      map[text.slice(0, split).trim()] = text.slice(split + 1).trim().toUpperCase()
    })
  return map
}

// 解析题目配置：兼容新 JSON 格式与旧的 1:A,2:B 格式
const parseQuestionConfig = (answerKey, count) => {
  const rows = []
  const text = String(answerKey || '').trim()
  if (text.startsWith('[')) {
    try {
      JSON.parse(text).forEach((item) => {
        const no = Number(item.no)
        if (!no) return
        rows.push({
          no,
          type: item.type === 'ESSAY' ? 'ESSAY' : 'CHOICE',
          answer: item.answer || '',
          text: item.text || '',
          imageUrl: item.imageUrl || ''
        })
      })
    } catch (e) {
      // JSON 解析失败时按旧格式处理
    }
  }
  if (rows.length === 0) {
    const map = parseAnswerKey(answerKey)
    Object.keys(map).forEach((no) => {
      rows.push({ no: Number(no), type: 'CHOICE', answer: map[no], text: '', imageUrl: '' })
    })
  }
  rows.sort((a, b) => a.no - b.no)
  const total = Math.max(Number(count) || 0, rows.length)
  const result = []
  for (let no = 1; no <= total; no += 1) {
    const exist = rows.find((row) => row.no === no)
    result.push(exist || { no, type: 'CHOICE', answer: '', text: '', imageUrl: '' })
  }
  return result
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, {
    id: row.id,
    level: row.level,
    title: row.title,
    paperType: row.paperType || 'QUESTION',
    imageUrl: row.imageUrl || '',
    questionCount: row.questionCount || 8,
    passScore: row.passScore || 60,
    status: row.status
  })
  if (form.paperType === 'IMAGE') {
    answerRows.value = parseQuestionConfig(row.answerKey, form.questionCount)
  } else {
    syncAnswerRows()
  }
  loadLevelQuestionCount(form.level)
  dialogTitle.value = '编辑试卷'
  dialogVisible.value = true
}

const handleUploadImage = async ({ file, onSuccess, onError }) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (file.size > 20 * 1024 * 1024) {
    ElMessage.warning('试卷图片不能超过 20MB')
    return
  }
  try {
    form.imageUrl = await uploadPaperImage(file)
    onSuccess?.(form.imageUrl)
  } catch (error) {
    ElMessage.error(error.message || '图片上传失败')
    onError?.(error)
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    const payload = { ...form }
    if (payload.paperType === 'IMAGE') {
      // 题目配置存 JSON，兼容选择题与简答题（答案均可留空）
      payload.answerKey = JSON.stringify(
        answerRows.value.map((row) => ({
          no: row.no,
          type: row.type,
          answer: row.type === 'CHOICE' ? (row.answer || '') : '',
          text: row.type === 'ESSAY' ? (row.text || '') : '',
          imageUrl: row.type === 'ESSAY' ? (row.imageUrl || '') : ''
        }))
      )
      payload.questionCount = answerRows.value.length
    } else {
      payload.imageUrl = ''
      payload.answerKey = ''
    }
    try {
      if (form.id) {
        await updatePaper(payload)
        ElMessage.success('修改成功')
      } else {
        await addPaper(payload)
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      fetchData()
    } catch (e) {
      // 错误已由 request 拦截器提示
    } finally {
      submitting.value = false
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除「${levelLabel(row.level)}」的试卷吗？`, '提示', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  })
    .then(async () => {
      try {
        await deletePaper(row.id)
        ElMessage.success('删除成功')
        fetchData()
      } catch (e) {
        // ignore
      }
    })
    .catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.paper-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-card,
.action-card,
.table-card {
  border-radius: 8px;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.total-tip {
  font-size: 13px;
  color: #909399;
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.question-tip {
  font-size: 13px;
  color: #606266;
}

.question-tip b {
  color: #1976d2;
  padding: 0 4px;
}

.paper-upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.paper-upload-box {
  width: 180px;
  height: 120px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #909399;
  font-size: 13px;
  cursor: pointer;
}

.paper-upload-box:hover {
  border-color: #1976d2;
  color: #1976d2;
}

.paper-preview {
  width: 180px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  display: block;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
}

.form-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #909399;
}

.answer-board {
  width: 100%;
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.answer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0;
  border-bottom: 1px dashed #f2f3f5;
}

.answer-row:last-child {
  border-bottom: none;
}

.answer-no {
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
  width: 60px;
}

.answer-right {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.answer-choices {
  flex-shrink: 0;
}

.essay-answer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.essay-input {
  width: 220px;
}

.essay-image {
  width: 36px;
  height: 36px;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  cursor: pointer;
}
</style>
