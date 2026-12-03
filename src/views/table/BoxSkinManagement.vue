<template>
  <div class="box-skin-page">
    <section class="summary-strip">
      <div class="summary-item">
        <span class="summary-label">记录总数</span>
        <strong>{{ total }}</strong>
      </div>
      <div class="summary-item">
        <span class="summary-label">本页纸箱生产</span>
        <strong>{{ pageProductionBox }}</strong>
      </div>
      <div class="summary-item">
        <span class="summary-label">本页纸板生产</span>
        <strong>{{ pageProductionBoard }}</strong>
      </div>
      <div class="summary-item">
        <span class="summary-label">本页纸箱结余</span>
        <strong :class="{ 'negative-value': latestBalanceBox < 0 }">{{ latestBalanceBox }}</strong>
      </div>
      <div class="summary-item">
        <span class="summary-label">本页纸板结余</span>
        <strong :class="{ 'negative-value': latestBalanceBoard < 0 }">{{ latestBalanceBoard }}</strong>
      </div>
    </section>

    <section class="filter-bar">
      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 260px"
            @change="handleQuery"
          />
        </el-form-item>
        <el-form-item label="班组">
          <el-select
            v-model="query.classes"
            placeholder="全部班组"
            clearable
            style="width: 140px"
            @change="handleQuery"
          >
            <el-option v-for="item in classOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="primary-actions">
        <el-button :icon="Download" :loading="exporting" @click="exportRecords">导出</el-button>
        <el-button type="primary" :icon="Plus" @click="openCreateDialog">新增记录</el-button>
      </div>
    </section>

    <section class="table-panel">
      <div class="panel-heading">
        <div>
          <h2>每日箱皮结算</h2>
          <span>共 {{ total }} 条记录</span>
        </div>
        <el-button text :icon="Refresh" :loading="loading" @click="loadRecords">刷新</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="recordList"
        row-key="id"
        border
        stripe
        empty-text="暂无箱皮记录"
      >
        <el-table-column label="日期" prop="recordDate" width="110" fixed="left" />
        <el-table-column label="班组" prop="classes" width="100" align="center">
          <template #default="{ row }">
            <el-tag effect="plain">{{ row.classes || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="纸箱生产" width="105" align="right">
          <template #default="{ row }">{{ formatNumber(row.productionBox) }}</template>
        </el-table-column>
        <el-table-column label="纸板生产" width="105" align="right">
          <template #default="{ row }">{{ formatNumber(row.productionBoard) }}</template>
        </el-table-column>
        <el-table-column label="纸箱使用" width="105" align="right">
          <template #default="{ row }">{{ formatNumber(row.usedBox) }}</template>
        </el-table-column>
        <el-table-column label="纸板使用" width="105" align="right">
          <template #default="{ row }">{{ formatNumber(row.usedBoard) }}</template>
        </el-table-column>
        <el-table-column label="上班交班结余" min-width="150">
          <template #default="{ row }">
            <div class="balance-cell">
              <span>箱 {{ formatNumber(row.yesterdaySurplusBox) }}</span>
              <span>板 {{ formatNumber(row.yesterdaySurplusBoard) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="本班交班结余" min-width="150">
          <template #default="{ row }">
            <div class="balance-cell">
              <span :class="{ 'negative-value': row.surplusBox < 0 }">
                箱 {{ formatNumber(row.surplusBox) }}
              </span>
              <span :class="{ 'negative-value': row.surplusBoard < 0 }">
                板 {{ formatNumber(row.surplusBoard) }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作人" prop="createdName" width="110">
          <template #default="{ row }">{{ row.createdName || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openDetailDrawer(row)">
              明细
            </el-button>
            <el-button link type="primary" :icon="Edit" @click="openEditDialog(row)">
              编辑
            </el-button>
            <el-button link type="danger" :icon="DeleteIcon" @click="confirmDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-bar">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="loadRecords"
        />
      </div>
    </section>

    <el-dialog
      v-model="formDialog.visible"
      :title="formDialog.mode === 'edit' ? '编辑箱皮记录' : '新增箱皮记录'"
      width="min(960px, 95vw)"
      class="box-record-dialog"
      destroy-on-close
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form
        ref="recordFormRef"
        :model="form"
        :rules="formRules"
        label-width="94px"
        v-loading="formDialog.loadingDetail"
      >
        <div class="form-section">
          <div class="form-section-title">基础信息</div>
          <el-row :gutter="20">
            <el-col :xs="24" :sm="12">
              <el-form-item label="记录日期" prop="recordDate">
                <el-date-picker
                  v-model="form.recordDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择日期"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="班组" prop="classes">
                <el-select v-model="form.classes" placeholder="请选择班组" style="width: 100%">
                  <el-option
                    v-for="item in classOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="form-section-title">
            <span>纸箱生产</span>
            <el-button link type="primary" :icon="Plus" @click="addUsageLine('productionBox')">
              添加
            </el-button>
          </div>
          <div class="usage-editor header-row">
            <span>类型</span>
            <span>数量</span>
            <span>备注</span>
            <span></span>
          </div>
          <div
            v-for="(item, index) in form.productionBox"
            :key="`production-${index}`"
            class="usage-editor"
          >
            <el-select v-model="item.type" placeholder="请选择类型">
              <el-option
                v-for="option in productionTypeOptions"
                :key="option"
                :label="option"
                :value="option"
              />
            </el-select>
            <el-input-number
              v-model="item.quantity"
              :min="0"
              :precision="0"
              controls-position="right"
            />
            <el-input v-model="item.remark" maxlength="255" placeholder="备注" />
            <el-button
              text
              type="danger"
              :icon="DeleteIcon"
              @click="removeUsageLine('productionBox', index)"
            />
          </div>
          <el-empty
            v-if="form.productionBox.length === 0"
            :image-size="42"
            description="暂无生产明细"
          />
        </div>

        <div class="form-section">
          <div class="form-section-title">纸板生产</div>
          <el-row :gutter="20">
            <el-col :xs="24" :sm="12">
              <el-form-item label="生产数量">
                <el-input-number
                  v-model="form.productionBoard"
                  :min="0"
                  :precision="0"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="form-section-title">
            <span>纸箱使用</span>
            <el-button link type="primary" :icon="Plus" @click="addUsageLine('boxUsage')">
              添加
            </el-button>
          </div>
          <div class="usage-editor header-row">
            <span>类型</span>
            <span>数量</span>
            <span>备注</span>
            <span></span>
          </div>
          <div
            v-for="(item, index) in form.boxUsage"
            :key="`box-${index}`"
            class="usage-editor"
          >
            <el-select v-model="item.type" placeholder="请选择类型">
              <el-option
                v-for="option in boxUsageTypeOptions"
                :key="option"
                :label="option"
                :value="option"
              />
            </el-select>
            <el-input-number
              v-model="item.quantity"
              :min="0"
              :precision="0"
              controls-position="right"
            />
            <el-input v-model="item.remark" maxlength="255" placeholder="备注" />
            <el-button
              text
              type="danger"
              :icon="DeleteIcon"
              @click="removeUsageLine('boxUsage', index)"
            />
          </div>
          <el-empty
            v-if="form.boxUsage.length === 0"
            :image-size="42"
            description="暂无纸箱使用明细"
          />
        </div>

        <div class="form-section">
          <div class="form-section-title">
            <span>纸板使用</span>
            <el-button link type="primary" :icon="Plus" @click="addUsageLine('boardUsage')">
              添加
            </el-button>
          </div>
          <div class="usage-editor header-row">
            <span>类型</span>
            <span>数量</span>
            <span>备注</span>
            <span></span>
          </div>
          <div
            v-for="(item, index) in form.boardUsage"
            :key="`board-${index}`"
            class="usage-editor"
          >
            <el-select v-model="item.type" placeholder="请选择类型">
              <el-option
                v-for="option in boardUsageTypeOptions"
                :key="option"
                :label="option"
                :value="option"
              />
            </el-select>
            <el-input-number
              v-model="item.quantity"
              :min="0"
              :precision="0"
              controls-position="right"
            />
            <el-input v-model="item.remark" maxlength="255" placeholder="备注" />
            <el-button
              text
              type="danger"
              :icon="DeleteIcon"
              @click="removeUsageLine('boardUsage', index)"
            />
          </div>
          <el-empty
            v-if="form.boardUsage.length === 0"
            :image-size="42"
            description="暂无纸板使用明细"
          />
        </div>

        <div class="balance-preview">
          <div>
            <span>上班交班结余</span>
            <strong>箱 {{ form.yesterdaySurplusBox }} / 板 {{ form.yesterdaySurplusBoard }}</strong>
          </div>
          <div>
            <span>本班交班结余</span>
            <strong :class="{ 'negative-value': calculatedSurplusBox < 0 }">
              箱 {{ calculatedSurplusBox }} / 板 {{ calculatedSurplusBoard }}
            </strong>
          </div>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="formDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="formDialog.saving" @click="submitRecord">
          保存
        </el-button>
      </template>
    </el-dialog>

    <el-drawer
      v-model="detailDrawer.visible"
      title="箱皮记录明细"
      size="min(760px, 92vw)"
      destroy-on-close
    >
      <div v-loading="detailDrawer.loading" class="detail-content">
        <template v-if="detailDrawer.data">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="日期">
              {{ detailDrawer.data.recordDate }}
            </el-descriptions-item>
            <el-descriptions-item label="班组">
              {{ detailDrawer.data.classes }}
            </el-descriptions-item>
            <el-descriptions-item label="纸箱生产">
              {{ formatNumber(detailDrawer.data.productionBox) }}
            </el-descriptions-item>
            <el-descriptions-item label="纸板生产">
              {{ formatNumber(detailDrawer.data.productionBoard) }}
            </el-descriptions-item>
            <el-descriptions-item label="纸箱使用">
              {{ formatNumber(detailDrawer.data.usedBox) }}
            </el-descriptions-item>
            <el-descriptions-item label="纸板使用">
              {{ formatNumber(detailDrawer.data.usedBoard) }}
            </el-descriptions-item>
            <el-descriptions-item label="上班交班结余">
              箱 {{ formatNumber(detailDrawer.data.yesterdaySurplusBox) }} /
              板 {{ formatNumber(detailDrawer.data.yesterdaySurplusBoard) }}
            </el-descriptions-item>
            <el-descriptions-item label="本班交班结余">
              箱 {{ formatNumber(detailDrawer.data.surplusBox) }} /
              板 {{ formatNumber(detailDrawer.data.surplusBoard) }}
            </el-descriptions-item>
          </el-descriptions>

          <el-tabs v-model="detailDrawer.tab" class="detail-tabs">
            <el-tab-pane label="纸箱生产" name="production">
              <el-table
                :data="detailDrawer.data.productionBoxDetails || []"
                border
                empty-text="暂无明细"
              >
                <el-table-column prop="type" label="类型" min-width="130" />
                <el-table-column prop="quantity" label="数量" width="100" align="right" />
                <el-table-column prop="remark" label="备注" min-width="180" />
              </el-table>
            </el-tab-pane>
            <el-tab-pane label="纸箱使用" name="box">
              <el-table
                :data="detailDrawer.data.boxUsageDetails || []"
                border
                empty-text="暂无明细"
              >
                <el-table-column prop="type" label="类型" min-width="130" />
                <el-table-column prop="quantity" label="数量" width="100" align="right" />
                <el-table-column prop="remark" label="备注" min-width="180" />
              </el-table>
            </el-tab-pane>
            <el-tab-pane label="纸板使用" name="board">
              <el-table
                :data="detailDrawer.data.boardUsageDetails || []"
                border
                empty-text="暂无明细"
              >
                <el-table-column prop="type" label="类型" min-width="130" />
                <el-table-column prop="quantity" label="数量" width="100" align="right" />
                <el-table-column prop="remark" label="备注" min-width="180" />
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </template>
      </div>
      <template #footer>
        <el-button @click="detailDrawer.visible = false">关闭</el-button>
        <el-button
          type="primary"
          :icon="Edit"
          @click="editFromDetail"
        >
          编辑记录
        </el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete as DeleteIcon, Download, Edit, Plus, Refresh, Search, View } from '@element-plus/icons-vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import dayjs from 'dayjs'
import {
  addBoxSkinRecord,
  deleteBoxSkinRecord,
  getBoxSkinRecordDetail,
  getBoxSkinRecords,
  getPreviousBoxSkinBalance,
  updateBoxSkinRecord
} from '@/api/table/boxSkin'

const classOptions = ['甲班', '乙班', '管理组']
const productionTypeOptions = ['正常生产', '其他']
const boxUsageTypeOptions = [
  '退回西库',
  '机械手垃',
  '卷包',
  '加料机',
  '除尘',
  '烟沫',
  '梗签',
  '湿垃圾',
  '其他'
]
const boardUsageTypeOptions = ['退回西库', '其他']

const loading = ref(false)
const exporting = ref(false)
const recordList = ref([])
const total = ref(0)
const dateRange = ref([])
const query = reactive({
  classes: '',
  page: 1,
  pageSize: 10
})

const pageProductionBox = computed(() =>
  recordList.value.reduce((sum, item) => sum + Number(item.productionBox || 0), 0)
)
const pageProductionBoard = computed(() =>
  recordList.value.reduce((sum, item) => sum + Number(item.productionBoard || 0), 0)
)
const latestBalanceBox = computed(() => Number(recordList.value[0]?.surplusBox || 0))
const latestBalanceBoard = computed(() => Number(recordList.value[0]?.surplusBoard || 0))

const createUsageLine = (type = '') => ({
  type,
  quantity: 0,
  remark: ''
})

const emptyForm = () => ({
  id: null,
  recordDate: dayjs().format('YYYY-MM-DD'),
  classes: '',
  productionBoard: 0,
  yesterdaySurplusBox: 0,
  yesterdaySurplusBoard: 0,
  productionBox: [createUsageLine('正常生产')],
  boxUsage: [],
  boardUsage: []
})

const form = reactive(emptyForm())
const recordFormRef = ref()
const formRules = {
  recordDate: [{ required: true, message: '请选择记录日期', trigger: 'change' }],
  classes: [{ required: true, message: '请选择班组', trigger: 'change' }]
}
const formDialog = reactive({
  visible: false,
  mode: 'create',
  saving: false,
  loadingDetail: false
})

const detailDrawer = reactive({
  visible: false,
  loading: false,
  tab: 'production',
  data: null
})

let loadingForm = false

const sumLines = rows =>
  rows.reduce((sum, item) => sum + Number(item.quantity || 0), 0)

const calculatedSurplusBox = computed(
  () =>
    Number(form.yesterdaySurplusBox || 0) +
    sumLines(form.productionBox) -
    sumLines(form.boxUsage) -
    Number(form.productionBoard || 0)
)
const calculatedSurplusBoard = computed(
  () =>
    Number(form.yesterdaySurplusBoard || 0) +
    Number(form.productionBoard || 0) -
    sumLines(form.boardUsage)
)

const buildQueryParams = () => ({
  classes: query.classes || undefined,
  startDate: dateRange.value?.[0] || undefined,
  endDate: dateRange.value?.[1] || undefined,
  page: query.page,
  pageSize: query.pageSize
})

const loadRecords = async () => {
  loading.value = true
  try {
    const response = await getBoxSkinRecords(buildQueryParams())
    recordList.value = response.data?.list || []
    total.value = response.data?.total || 0
  } catch (error) {
    recordList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  query.page = 1
  loadRecords()
}

const resetQuery = () => {
  query.classes = ''
  query.page = 1
  dateRange.value = []
  loadRecords()
}

const handlePageSizeChange = () => {
  query.page = 1
  loadRecords()
}

const loadPreviousBalance = async () => {
  if (!form.recordDate || !form.classes) {
    form.yesterdaySurplusBox = 0
    form.yesterdaySurplusBoard = 0
    return
  }
  try {
    const response = await getPreviousBoxSkinBalance({
      classes: form.classes,
      date: form.recordDate
    })
    form.yesterdaySurplusBox = response.data?.surplusBox || 0
    form.yesterdaySurplusBoard = response.data?.surplusBoard || 0
  } catch (error) {
    form.yesterdaySurplusBox = 0
    form.yesterdaySurplusBoard = 0
  }
}

watch(
  () => [form.recordDate, form.classes],
  () => {
    if (formDialog.visible && !loadingForm) {
      loadPreviousBalance()
    }
  }
)

const openCreateDialog = () => {
  Object.assign(form, emptyForm())
  formDialog.mode = 'create'
  formDialog.visible = true
}

const openEditDialog = async row => {
  formDialog.mode = 'edit'
  formDialog.visible = true
  formDialog.loadingDetail = true
  loadingForm = true
  try {
    const response = await getBoxSkinRecordDetail(row.id)
    const detail = response.data
    Object.assign(form, {
      id: detail.id,
      recordDate: detail.recordDate,
      classes: detail.classes,
      productionBoard: detail.productionBoard || 0,
      yesterdaySurplusBox: detail.yesterdaySurplusBox || 0,
      yesterdaySurplusBoard: detail.yesterdaySurplusBoard || 0,
      productionBox: (detail.productionBoxDetails || []).map(item => ({ ...item })),
      boxUsage: (detail.boxUsageDetails || []).map(item => ({ ...item })),
      boardUsage: (detail.boardUsageDetails || []).map(item => ({ ...item }))
    })
  } catch (error) {
    formDialog.visible = false
  } finally {
    await nextTick()
    loadingForm = false
    formDialog.loadingDetail = false
  }
}

const addUsageLine = field => {
  const type = field === 'productionBox' ? '正常生产' : '退回西库'
  form[field].push(createUsageLine(type))
}

const removeUsageLine = (field, index) => {
  form[field].splice(index, 1)
}

const normalizeLines = rows =>
  rows
    .filter(item => Number(item.quantity || 0) > 0)
    .map(item => ({
      type: item.type,
      quantity: Number(item.quantity || 0),
      remark: item.remark || ''
    }))

const validateUsageRows = () => {
  const groups = [
    ['纸箱生产', form.productionBox],
    ['纸箱使用', form.boxUsage],
    ['纸板使用', form.boardUsage]
  ]
  for (const [label, rows] of groups) {
    const invalid = rows.find(
      item => Number(item.quantity || 0) > 0 && !String(item.type || '').trim()
    )
    if (invalid) {
      ElMessage.warning(`${label}存在未选择类型的明细`)
      return false
    }
  }
  return true
}

const submitRecord = async () => {
  if (!recordFormRef.value) return
  const valid = await recordFormRef.value.validate().catch(() => false)
  if (!valid || !validateUsageRows()) return

  const payload = {
    date: form.recordDate,
    classes: form.classes,
    productionBox: normalizeLines(form.productionBox),
    productionBoard: Number(form.productionBoard || 0),
    boxUsage: normalizeLines(form.boxUsage),
    boardUsage: normalizeLines(form.boardUsage)
  }

  formDialog.saving = true
  try {
    if (formDialog.mode === 'edit') {
      await updateBoxSkinRecord(form.id, payload)
      ElMessage.success('记录已更新')
    } else {
      await addBoxSkinRecord(payload)
      ElMessage.success('记录已新增')
    }
    formDialog.visible = false
    await loadRecords()
  } catch (error) {
    // 请求层统一显示后端返回的具体错误。
  } finally {
    formDialog.saving = false
  }
}

const resetForm = () => {
  Object.assign(form, emptyForm())
  recordFormRef.value?.clearValidate()
  formDialog.saving = false
}

const openDetailDrawer = async row => {
  detailDrawer.visible = true
  detailDrawer.loading = true
  detailDrawer.tab = 'production'
  detailDrawer.data = null
  try {
    const response = await getBoxSkinRecordDetail(row.id)
    detailDrawer.data = response.data
  } catch (error) {
    detailDrawer.visible = false
  } finally {
    detailDrawer.loading = false
  }
}

const editFromDetail = () => {
  const id = detailDrawer.data?.id
  detailDrawer.visible = false
  if (id) {
    openEditDialog({ id })
  }
}

const confirmDelete = async row => {
  try {
    await ElMessageBox.confirm(
      `确定删除 ${row.recordDate} ${row.classes} 的箱皮记录吗？`,
      '删除记录',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      }
    )
    await deleteBoxSkinRecord(row.id)
    ElMessage.success('记录已删除')
    if (recordList.value.length === 1 && query.page > 1) {
      query.page -= 1
    }
    await loadRecords()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      // 请求错误已由请求层提示。
    }
  }
}

const exportRecords = async () => {
  exporting.value = true
  try {
    const response = await getBoxSkinRecords({
      ...buildQueryParams(),
      page: 1,
      pageSize: 10000
    })
    const rows = response.data?.list || []
    if (rows.length === 0) {
      ElMessage.warning('没有可导出的记录')
      return
    }

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('箱皮结算')
    worksheet.columns = [
      { header: '日期', key: 'recordDate', width: 13 },
      { header: '班组', key: 'classes', width: 12 },
      { header: '纸箱生产', key: 'productionBox', width: 13 },
      { header: '纸板生产', key: 'productionBoard', width: 13 },
      { header: '纸箱使用', key: 'usedBox', width: 13 },
      { header: '纸板使用', key: 'usedBoard', width: 13 },
      { header: '昨日纸箱结余', key: 'yesterdaySurplusBox', width: 16 },
      { header: '昨日纸板结余', key: 'yesterdaySurplusBoard', width: 16 },
      { header: '本日纸箱结余', key: 'surplusBox', width: 16 },
      { header: '本日纸板结余', key: 'surplusBoard', width: 16 },
      { header: '操作人', key: 'createdName', width: 12 },
      { header: '创建时间', key: 'createdTime', width: 21 }
    ]
    rows.forEach(item => {
      worksheet.addRow({
        ...item,
        createdName: item.createdName || '',
        createdTime: item.createdTime ? dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss') : ''
      })
    })
    const header = worksheet.getRow(1)
    header.font = { bold: true }
    header.alignment = { horizontal: 'center' }
    worksheet.views = [{ state: 'frozen', ySplit: 1 }]

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    saveAs(blob, `箱皮结算_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    // 请求层统一显示错误。
  } finally {
    exporting.value = false
  }
}

const formatNumber = value => Number(value || 0)

onMounted(loadRecords)
</script>

<style scoped>
.box-skin-page {
  min-width: 0;
  padding: 16px;
  background: #f5f7fa;
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(130px, 1fr));
  margin-bottom: 14px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px;
  border-right: 1px solid #f0f2f5;
}

.summary-item:last-child {
  border-right: none;
}

.summary-label {
  color: #909399;
  font-size: 13px;
}

.summary-item strong {
  color: #303133;
  font-size: 23px;
  font-weight: 600;
}

.filter-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
  padding: 16px 16px 0;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
}

.filter-form {
  min-width: 0;
}

.primary-actions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  padding-bottom: 16px;
}

.table-panel {
  overflow: hidden;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
}

.panel-heading > div {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.panel-heading h2 {
  margin: 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.panel-heading span {
  color: #909399;
  font-size: 13px;
}

.balance-cell {
  display: flex;
  gap: 12px;
}

.negative-value {
  color: #f56c6c !important;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

.form-section {
  margin-bottom: 22px;
}

.form-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  margin-bottom: 10px;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.usage-editor {
  display: grid;
  grid-template-columns: minmax(130px, 1fr) 130px minmax(180px, 1.6fr) 34px;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  padding: 7px 0;
}

.usage-editor.header-row {
  min-height: 30px;
  padding: 0;
  color: #909399;
  font-size: 12px;
  font-weight: 400;
}

.balance-preview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.balance-preview > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.balance-preview span {
  color: #909399;
  font-size: 12px;
}

.balance-preview strong {
  color: #303133;
  font-size: 15px;
}

.detail-content {
  min-height: 180px;
}

.detail-tabs {
  margin-top: 20px;
}

:deep(.box-record-dialog .el-dialog__body) {
  max-height: calc(100vh - 180px);
  overflow-y: auto;
}

:deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 1100px) {
  .summary-strip {
    grid-template-columns: repeat(3, minmax(120px, 1fr));
  }

  .summary-item:nth-child(3) {
    border-right: none;
  }

  .summary-item:nth-child(n + 4) {
    border-top: 1px solid #f0f2f5;
  }
}

@media (max-width: 820px) {
  .box-skin-page {
    padding: 12px;
  }

  .summary-strip {
    grid-template-columns: repeat(2, minmax(120px, 1fr));
  }

  .summary-item {
    border-right: none;
  }

  .summary-item:nth-child(even) {
    border-left: 1px solid #f0f2f5;
  }

  .summary-item:nth-child(n + 3) {
    border-top: 1px solid #f0f2f5;
  }

  .filter-bar {
    flex-direction: column;
  }

  .filter-form {
    width: 100%;
  }

  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }

  .primary-actions {
    width: 100%;
    padding-bottom: 16px;
  }

  .primary-actions .el-button {
    flex: 1;
  }

  .usage-editor,
  .usage-editor.header-row {
    grid-template-columns: 1fr 100px 34px;
  }

  .usage-editor.header-row span:nth-child(3),
  .usage-editor > :nth-child(3) {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .usage-editor.header-row {
    display: none;
  }

  .balance-preview {
    grid-template-columns: 1fr;
  }

  .pagination-bar {
    justify-content: flex-start;
    overflow-x: auto;
  }
}
</style>
