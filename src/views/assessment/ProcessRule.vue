<template>
  <el-card class="page-container">

    <template #header>
        <div class="header">
            <div class="header-left">
            <span class="title">考核规则维护</span>
            <el-radio-group
              v-model="ruleType"
              @change="handleRuleTypeChange"
              class="rule-type-radio radio-with-gap"
            >
              <el-radio-button label="PROCESS">工艺</el-radio-button>
              <el-radio-button label="SITE">现场</el-radio-button>
              <el-radio-button label="EQUIPMENT">设备</el-radio-button>
            </el-radio-group>
            </div>

            <el-space>
            <el-button type="primary" @click="downloadTemplate">
                下载Excel
            </el-button>

            <el-upload
                :show-file-list="false"
                :http-request="uploadExcel"
            >
                <el-button type="success">
                导入Excel
                </el-button>
            </el-upload>

            <el-button type="warning" @click="openDialog()">
                新增规则
            </el-button>
            </el-space>
        </div>
        </template>



    <!-- 查询条件 -->
    <el-form :inline="true" :model="query" class="query-form">
      <el-form-item label="制度章节">
        <el-input
          v-model="query.ruleSection"
          placeholder="如 6.1.3"
          clearable
        />
      </el-form-item>

      <el-form-item label="关键字">
        <el-input
          v-model="query.keyword"
          placeholder="规则描述"
          clearable
        />
      </el-form-item>

      <el-form-item label="状态">
        <el-select v-model="query.status" clearable style="width: 100px">
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="0" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="loadData">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格 -->
    <el-table :data="tableData" border style="width: 100%">
      <el-table-column prop="ruleCode" label="规则编码" width="180" />
      <el-table-column prop="ruleSection" label="章节" width="100" />
      <el-table-column prop="ruleName" label="考核规则" />

      <el-table-column label="处罚" width="140">
        <template #default="{ row }">
          {{ row.penaltyAmount }} {{ row.penaltyUnit }}
        </template>
      </el-table-column>

      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-switch
            v-model="row.status"
            :active-value="1"
            :inactive-value="0"
            @change="toggleStatus(row)"
          />
        </template>
      </el-table-column>

      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDialog(row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      class="pagination"
      background
      layout="total, sizes, prev, pager, next"
      :total="page.total"
      v-model:current-page="query.pageNum"
      v-model:page-size="query.pageSize"
      @current-change="loadData"
      @size-change="loadData"
    />

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogForm.id ? '编辑规则' : '新增规则'"
      width="600px"
    >
      <el-form :model="dialogForm" label-width="100px">
        <el-form-item label="规则编码">
          <el-input v-model="dialogForm.ruleCode" />
        </el-form-item>

        <el-form-item label="制度章节">
          <el-input v-model="dialogForm.ruleSection" />
        </el-form-item>

        <el-form-item label="规则描述">
          <el-input
            v-model="dialogForm.ruleName"
            type="textarea"
            rows="3"
          />
        </el-form-item>

        <el-form-item label="处罚金额">
          <el-input-number
            v-model="dialogForm.penaltyAmount"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="单位">
          <el-input v-model="dialogForm.penaltyUnit" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="dialogForm.remark" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRule">保存</el-button>
      </template>
    </el-dialog>

  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getRulePage, exportRuleExcel, importRuleExcel } from '@/api/sixs/assessment'
// , saveRuleApi, updateStatusApi, importRuleExcel
const ruleType = ref('PROCESS')
const query = reactive({
  ruleType: ruleType.value,
  ruleSection: '',
  keyword: '',
  status: null,
  pageNum: 1,
  pageSize: 10
})


const handleRuleTypeChange = () => {
  query.pageNum = 1
  loadData()
}

const page = reactive({
  total: 0
})

const tableData = ref([])

const dialogVisible = ref(false)
const dialogForm = reactive({
  id: null,
  ruleType: 'PROCESS',
  ruleCode: '',
  ruleSection: '',
  ruleName: '',
  penaltyAmount: 0,
  penaltyUnit: '元/次',
  remark: '',
  status: 1
})

const loadData = async () => {
  const res = await getRulePage(query)
  tableData.value = res.data.list
  page.total = res.data.total
}

const resetQuery = () => {
  query.ruleSection = ''
  query.keyword = ''
  query.status = null
  query.pageNum = 1
  loadData()
}

const openDialog = (row) => {
  Object.assign(dialogForm, row || {
    id: null,
    ruleType: 'PROCESS',
    ruleCode: '',
    ruleSection: '',
    ruleName: '',
    penaltyAmount: 0,
    penaltyUnit: '元/次',
    remark: '',
    status: 1
  })
  dialogVisible.value = true
}

const saveRule = async () => {
  // await saveRuleApi(dialogForm)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

const toggleStatus = async (row) => {
  // await updateStatusApi(row.id, row.status)
  ElMessage.success('状态已更新')
}

const downloadTemplate = async () => {
  try {
    const res = await exportRuleExcel({ ruleType: ruleType.value })
    // 兼容axios返回的文件流
    const blob = res.data instanceof Blob ? res.data : new Blob([res.data])
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${ruleType.value}_考核规则模板.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  } catch (e) {
    ElMessage.error('下载失败，请稍后重试')
  }
}

const uploadExcel = async ({ file }) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('ruleType', ruleType.value)
  try {
    const res = await importRuleExcel(formData)
    console.log('导入返回', res)
    ElMessage.success('Excel 导入成功')
    loadData()
  } catch (e) {
    ElMessage.error('Excel 导入失败，请检查文件格式或稍后重试')
  }
}

watch(ruleType, (val) => {
  query.ruleType = val
})

onMounted(loadData)
</script>

<style scoped>
.page-container {
  max-width: 1300px;
  margin: auto;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.query-form {
  margin-bottom: 16px;
}
.pagination {
  margin-top: 16px;
  text-align: right;
}
/* 增加 radio-group 与标题的间距 */
.radio-with-gap {
  margin-left: 32px;
}
</style>
