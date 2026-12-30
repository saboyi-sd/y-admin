<template>
  <div class="question-container">
    <!-- 查询区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="query" class="flex flex-wrap items-center gap-4">
        <el-form-item label="分类" class="!mb-0 !mr-0">
          <el-select
            v-model="query.category"
            placeholder="全部分类"
            clearable
            filterable
            allow-create
            style="width: 170px"
          >
            <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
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
        <el-form-item label="题干" class="!mb-0 !mr-0">
          <el-input
            v-model="query.keyword"
            placeholder="请输入题干关键词"
            clearable
            style="width: 220px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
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
          新增题目
        </el-button>
        <div class="action-right">
          <el-tooltip content="刷新">
            <el-button circle @click="fetchData">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
          <span class="total-tip">共 {{ total }} 道题</span>
        </div>
      </div>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="list" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="category" label="分类" width="110">
          <template #default="{ row }">
            <el-tag effect="plain">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="等级" width="90">
          <template #default="{ row }">
            {{ levelLabel(row.level) }}
          </template>
        </el-table-column>
        <el-table-column prop="questionType" label="题型" width="90">
          <template #default="{ row }">
            {{ typeLabel(row.questionType) }}
          </template>
        </el-table-column>
        <el-table-column prop="questionTitle" label="题干" min-width="260" show-overflow-tooltip />
        <el-table-column prop="answer" label="答案" width="90" />
        <el-table-column prop="difficulty" label="难度" width="90">
          <template #default="{ row }">
            <el-tag :type="difficultyTag(row.difficulty)" effect="light">
              {{ difficultyLabel(row.difficulty) }}
            </el-tag>
          </template>
        </el-table-column>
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="680px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="分类" prop="category">
          <el-select
            v-model="form.category"
            placeholder="请选择或输入分类"
            filterable
            allow-create
            default-first-option
            style="width: 100%"
          >
            <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="等级">
          <el-radio-group v-model="form.level">
            <el-radio :label="0">通用</el-radio>
            <el-radio v-for="item in levelOptions" :key="item.value" :label="item.value">
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="题型" prop="questionType">
          <el-radio-group v-model="form.questionType">
            <el-radio-button label="SINGLE">单选</el-radio-button>
            <el-radio-button label="MULTI">多选</el-radio-button>
            <el-radio-button label="JUDGE">判断</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="题干" prop="questionTitle">
          <el-input v-model="form.questionTitle" type="textarea" :rows="2" placeholder="请输入题干" />
        </el-form-item>
        <el-form-item label="选项A" prop="optionA">
          <el-input v-model="form.optionA" placeholder="请输入选项A" />
        </el-form-item>
        <el-form-item label="选项B" prop="optionB">
          <el-input v-model="form.optionB" placeholder="请输入选项B" />
        </el-form-item>
        <el-form-item label="选项C">
          <el-input v-model="form.optionC" placeholder="请输入选项C（判断题可留空）" />
        </el-form-item>
        <el-form-item label="选项D">
          <el-input v-model="form.optionD" placeholder="请输入选项D（判断题可留空）" />
        </el-form-item>
        <el-form-item label="正确答案" prop="answer">
          <el-input
            v-model="form.answer"
            placeholder="单选填A，多选填A,C"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="答案解析">
          <el-input v-model="form.analysis" type="textarea" :rows="3" placeholder="请输入答案解析" />
        </el-form-item>
        <el-form-item label="难度">
          <el-radio-group v-model="form.difficulty">
            <el-radio :label="1">简单</el-radio>
            <el-radio :label="2">中等</el-radio>
            <el-radio :label="3">困难</el-radio>
          </el-radio-group>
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
  getQuestionPage,
  getQuestionCategories,
  addQuestion,
  updateQuestion,
  deleteQuestion
} from '@/api/exam/question'

const query = reactive({
  category: '',
  level: '',
  status: '',
  keyword: '',
  pageNum: 1,
  pageSize: 10
})

const levelOptions = [
  { label: '一级', value: 1 },
  { label: '二级', value: 2 },
  { label: '三级', value: 3 },
  { label: '四级', value: 4 },
  { label: '五级', value: 5 }
]

const levelLabel = (val) => {
  if (val === 0 || val === null || val === undefined) return '通用'
  const item = levelOptions.find((opt) => opt.value === val)
  return item ? item.label : '通用'
}

const list = ref([])
const total = ref(0)
const loading = ref(false)
const categories = ref([])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()
const submitting = ref(false)

const defaultForm = () => ({
  id: '',
  category: '安全生产',
  level: 0,
  questionType: 'SINGLE',
  questionTitle: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  answer: '',
  analysis: '',
  difficulty: 2,
  status: 1
})

const form = reactive(defaultForm())

const rules = {
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  questionType: [{ required: true, message: '请选择题型', trigger: 'change' }],
  questionTitle: [{ required: true, message: '请输入题干', trigger: 'blur' }],
  optionA: [{ required: true, message: '请输入选项A', trigger: 'blur' }],
  optionB: [{ required: true, message: '请输入选项B', trigger: 'blur' }],
  answer: [{ required: true, message: '请输入正确答案', trigger: 'blur' }]
}

const typeLabel = (val) => {
  const map = { SINGLE: '单选', MULTI: '多选', JUDGE: '判断' }
  return map[val] || val
}

const difficultyLabel = (val) => {
  const map = { 1: '简单', 2: '中等', 3: '困难' }
  return map[val] || '中等'
}

const difficultyTag = (val) => {
  const map = { 1: 'success', 2: 'warning', 3: 'danger' }
  return map[val] || 'warning'
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getQuestionPage(query)
    list.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    const res = await getQuestionCategories()
    categories.value = res.data || []
  } catch (e) {
    categories.value = []
  }
}

const handleSearch = () => {
  query.pageNum = 1
  fetchData()
}

const handleReset = () => {
  query.category = ''
  query.level = ''
  query.status = ''
  query.keyword = ''
  query.pageNum = 1
  fetchData()
}

const resetForm = () => {
  Object.assign(form, defaultForm())
}

const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增题目'
  dialogVisible.value = true
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, {
    id: row.id,
    category: row.category,
    level: row.level ?? 0,
    questionType: row.questionType,
    questionTitle: row.questionTitle,
    optionA: row.optionA || '',
    optionB: row.optionB || '',
    optionC: row.optionC || '',
    optionD: row.optionD || '',
    answer: row.answer,
    analysis: row.analysis || '',
    difficulty: row.difficulty || 2,
    status: row.status
  })
  dialogTitle.value = '编辑题目'
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (form.id) {
        await updateQuestion({ ...form })
        ElMessage.success('修改成功')
      } else {
        await addQuestion({ ...form })
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      fetchData()
      loadCategories()
    } catch (e) {
      // 错误已由 request 拦截器提示
    } finally {
      submitting.value = false
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除题目「${row.questionTitle}」吗？`, '提示', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  }).then(async () => {
    try {
      await deleteQuestion(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (e) {
      // ignore
    }
  }).catch(() => {})
}

onMounted(() => {
  loadCategories()
  fetchData()
})
</script>

<style scoped>
.question-container {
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

.action-right {
  display: flex;
  align-items: center;
  gap: 12px;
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
</style>
