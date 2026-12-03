<template>
  <div class="work-order-page">
    <div class="page-header">
      <div>
        <h2>工单管理</h2>
        <p>维护生产批次工单和岗位验证任务。</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建工单</el-button>
    </div>

    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="批次号">
          <el-input v-model="query.batchNo" clearable placeholder="批次号" />
        </el-form-item>
        <el-form-item label="牌号">
          <el-input v-model="query.brand" clearable placeholder="牌号" />
        </el-form-item>
        <el-form-item label="线组">
          <el-select v-model="query.lineCode" clearable placeholder="全部" style="width: 120px">
            <el-option v-for="line in lineOptions" :key="line" :label="line" :value="line" />
          </el-select>
        </el-form-item>
        <el-form-item label="班组">
          <el-select v-model="query.teamCode" clearable placeholder="全部" style="width: 100px">
            <el-option label="甲班" value="JIA" />
            <el-option label="乙班" value="YI" />
          </el-select>
        </el-form-item>
        <el-form-item label="班次">
          <el-select v-model="query.shiftType" clearable placeholder="全部" style="width: 100px">
            <el-option label="白班" value="DAY" />
            <el-option label="中班" value="MID" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width: 130px">
            <el-option label="验证中" value="IN_VERIFICATION" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="异常" value="ABNORMAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="生产日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="rows" border>
        <el-table-column prop="productionDate" label="生产日期" width="115" />
        <el-table-column prop="batchNo" label="批次号" min-width="150" />
        <el-table-column prop="brand" label="牌号" min-width="140" />
        <el-table-column prop="lineCode" label="线组" width="90" />
        <el-table-column label="班组" width="90">
          <template #default="{ row }">{{ teamLabel(row.teamCode) }}</template>
        </el-table-column>
        <el-table-column label="班次" width="90">
          <template #default="{ row }">{{ shiftLabel(row.shiftType) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="105">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="number" label="工单序号" width="110" />
        <el-table-column prop="yield" label="投料量" width="110" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>

    <el-dialog v-model="formVisible" :title="form.id ? '编辑工单' : '新建工单'" width="620px" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="批次号" prop="batchNo">
              <el-input v-model="form.batchNo" placeholder="请输入批次号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="牌号" prop="brand">
              <el-input v-model="form.brand" placeholder="请输入牌号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="线组" prop="lineCode">
              <el-select v-model="form.lineCode" style="width: 100%">
                <el-option v-for="line in lineOptions" :key="line" :label="line" :value="line" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生产日期" prop="productionDate">
              <el-date-picker v-model="form.productionDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班组" prop="teamCode">
              <el-select v-model="form.teamCode" style="width: 100%">
                <el-option label="甲班" value="JIA" />
                <el-option label="乙班" value="YI" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班次" prop="shiftType">
              <el-select v-model="form.shiftType" style="width: 100%">
                <el-option label="白班" value="DAY" />
                <el-option label="中班" value="MID" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工单序号" prop="number">
              <el-input v-model="form.number" placeholder="请输入工单序号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投料量">
              <el-input v-model="form.yield" placeholder="请输入投料量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="验证中" value="IN_VERIFICATION" />
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="异常" value="ABNORMAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="图片地址">
              <el-input v-model="form.images" type="textarea" :rows="2" placeholder="多个地址用英文逗号分隔" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="工单详情" width="900px">
      <template v-if="detail">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="批次号">{{ detail.order.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="牌号">{{ detail.order.brand }}</el-descriptions-item>
          <el-descriptions-item label="生产日期">{{ detail.order.productionDate }}</el-descriptions-item>
          <el-descriptions-item label="班组">{{ teamLabel(detail.order.teamCode) }}</el-descriptions-item>
          <el-descriptions-item label="班次">{{ shiftLabel(detail.order.shiftType) }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusLabel(detail.order.status) }}</el-descriptions-item>
          <el-descriptions-item label="线组">{{ detail.order.lineCode }}</el-descriptions-item>
          <el-descriptions-item label="工单序号">{{ detail.order.number || '-' }}</el-descriptions-item>
          <el-descriptions-item label="投料量">{{ detail.order.yield || '-' }}</el-descriptions-item>
        </el-descriptions>
        <h3 class="task-title">岗位任务</h3>
        <el-table :data="detail.tasks" max-height="360" border>
          <el-table-column prop="segmentName" label="岗位" width="130" />
          <el-table-column label="进度" width="105">
            <template #default="{ row }">{{ row.dataCount || 0 }}/{{ row.requiredCount || 0 }}</template>
          </el-table-column>
          <el-table-column label="审批状态" width="145">
            <template #default="{ row }">{{ taskStatusLabel(row.status) }}</template>
          </el-table-column>
          <el-table-column label="责任班组" width="105">
            <template #default="{ row }">{{ teamLabel(row.assignedTeamCode) }}</template>
          </el-table-column>
          <el-table-column label="责任班次" width="105">
            <template #default="{ row }">{{ shiftLabel(row.assignedShiftType) }}</template>
          </el-table-column>
          <el-table-column prop="assignedShiftDate" label="班次日期" width="115" />
        </el-table>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  createWorkOrder,
  deleteWorkOrder,
  getWorkOrderDetail,
  getWorkOrderPage,
  updateWorkOrder
} from '@/api/table/workOrder'

const lineOptions = ['叶A', '叶B', '丝A', '丝B/C']
const loading = ref(false)
const saving = ref(false)
const rows = ref([])
const total = ref(0)
const dateRange = ref([])
const formVisible = ref(false)
const detailVisible = ref(false)
const detail = ref(null)
const formRef = ref()

const query = reactive({
  pageNum: 1,
  pageSize: 10,
  batchNo: '',
  brand: '',
  lineCode: '',
  teamCode: '',
  shiftType: '',
  status: '',
  startDate: '',
  endDate: ''
})

const emptyForm = () => ({
  id: null,
  batchNo: '',
  brand: '',
  lineCode: '叶A',
  productionDate: '',
  shiftType: 'DAY',
  teamCode: 'JIA',
  number: '',
  yield: '',
  status: 'IN_VERIFICATION',
  images: '',
  remark: ''
})

const form = reactive(emptyForm())
const rules = {
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  brand: [{ required: true, message: '请输入牌号', trigger: 'blur' }],
  lineCode: [{ required: true, message: '请选择线组', trigger: 'change' }],
  productionDate: [{ required: true, message: '请选择生产日期', trigger: 'change' }],
  shiftType: [{ required: true, message: '请选择班次', trigger: 'change' }],
  teamCode: [{ required: true, message: '请选择班组', trigger: 'change' }],
  number: [{ required: true, message: '请输入工单号', trigger: 'blur' }]
}

const teamLabel = code => code === 'JIA' ? '甲班' : code === 'YI' ? '乙班' : code
const shiftLabel = code => code === 'DAY' ? '白班' : code === 'MID' ? '中班' : code
const statusLabel = code => ({ IN_VERIFICATION: '验证中', COMPLETED: '已完成', ABNORMAL: '异常' }[code] || code)
const statusType = code => code === 'COMPLETED' ? 'success' : code === 'ABNORMAL' ? 'danger' : 'warning'
const taskStatusLabel = code => ({
  PENDING: '待提交',
  OPERATOR_SUBMITTED: '待段长',
  SECTION_APPROVED: '待跟班',
  FOLLOWER_VERIFIED: '待车间',
  COMPLETED: '已完成',
  EXCEPTION: '异常'
}[code] || code)

const loadData = async () => {
  loading.value = true
  try {
    query.startDate = dateRange.value?.[0] || ''
    query.endDate = dateRange.value?.[1] || ''
    const res = await getWorkOrderPage(query)
    rows.value = res.data?.list || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

const search = () => {
  query.pageNum = 1
  loadData()
}

const resetQuery = () => {
  Object.assign(query, {
    pageNum: 1,
    pageSize: 10,
    batchNo: '',
    brand: '',
    lineCode: '',
    teamCode: '',
    shiftType: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  dateRange.value = []
  loadData()
}

const resetForm = () => {
  Object.assign(form, emptyForm())
  formRef.value?.clearValidate()
}

const openCreate = () => {
  resetForm()
  formVisible.value = true
}

const openEdit = row => {
  resetForm()
  Object.assign(form, {
    id: row.id,
    batchNo: row.batchNo,
    brand: row.brand,
    lineCode: row.lineCode,
    productionDate: row.productionDate,
    shiftType: row.shiftType,
    teamCode: row.teamCode,
    number: row.number || '',
    yield: row.yield || '',
    status: row.status || 'IN_VERIFICATION',
    images: row.images || '',
    remark: row.remark || ''
  })
  formVisible.value = true
}

const openDetail = async row => {
  const res = await getWorkOrderDetail(row.id)
  detail.value = res.data
  detailVisible.value = true
}

const save = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    const payload = { ...form }
    delete payload.id
    if (form.id) {
      await updateWorkOrder(form.id, payload)
    } else {
      await createWorkOrder(payload)
    }
    ElMessage.success('保存成功')
    formVisible.value = false
    await loadData()
  } finally {
    saving.value = false
  }
}

const remove = async row => {
  await ElMessageBox.confirm(`确认删除批次 ${row.batchNo}？删除后不在列表显示，但验证历史会保留。`, '提示', { type: 'warning' })
  await deleteWorkOrder(row.id)
  ElMessage.success('删除成功')
  await loadData()
}

onMounted(loadData)
</script>

<style scoped>
.work-order-page { padding: 20px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.page-header h2 { margin: 0 0 6px; }
.page-header p { margin: 0; color: #909399; font-size: 13px; }
.filter-card { margin-bottom: 16px; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }
.task-title { margin: 22px 0 10px; font-size: 15px; }
</style>
