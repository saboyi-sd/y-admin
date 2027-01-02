<template>
  <div class="return-tobacco-container">
    <!-- 查询区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="query" class="flex flex-wrap items-center gap-4">
        <el-form-item label="类型" class="!mb-0 !mr-0">
          <el-select v-model="query.kind" placeholder="全部类型" clearable style="width: 140px">
            <el-option label="接收" value="receive" />
            <el-option label="掺兑" value="blend" />
            <el-option label="退走" value="ship" />
          </el-select>
        </el-form-item>
        <el-form-item label="牌号" class="!mb-0 !mr-0">
          <el-select v-model="query.brandId" placeholder="全部牌号" clearable filterable style="width: 180px">
            <el-option
              v-for="brand in brandOptions"
              :key="brand.value"
              :label="brand.label"
              :value="brand.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="类别" class="!mb-0 !mr-0">
          <el-select v-model="query.boxType" placeholder="全部类别" clearable style="width: 130px">
            <el-option label="木箱" value="木箱" />
            <el-option label="纸箱" value="纸箱" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字" class="!mb-0 !mr-0">
          <el-input
            v-model="query.keyword"
            placeholder="批次号 / 牌号 / 操作人"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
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

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <div class="table-head">
        <span class="total-tip">共 {{ total }} 条回退烟丝记录</span>
      </div>
      <el-table v-loading="loading" :data="list" style="width: 100%" stripe>
        <el-table-column prop="kind" label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="kindTagType(row.kind)" effect="light">
              {{ kindLabel(row.kind) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="brandName" label="牌号" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.brandName || row.brandId || '-' }}</template>
        </el-table-column>
        <el-table-column prop="batchId" label="批次号" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.batchId || '-' }}</template>
        </el-table-column>
        <el-table-column prop="boxType" label="类别" width="80" />
        <el-table-column prop="totalCount" label="数量" width="80">
          <template #default="{ row }">{{ row.totalCount || 0 }} 箱</template>
        </el-table-column>
        <el-table-column prop="totalWeight" label="重量" width="100">
          <template #default="{ row }">{{ formatWeight(row.totalWeight) }} kg</template>
        </el-table-column>
        <el-table-column prop="returnDate" label="退库日期" width="110">
          <template #default="{ row }">{{ row.returnDate || '-' }}</template>
        </el-table-column>
        <el-table-column prop="expireDate" label="过期日期" width="130">
          <template #default="{ row }">
            <span v-if="!row.expireDate">-</span>
            <el-tag v-else :type="isExpired(row.expireDate) ? 'danger' : 'info'" effect="plain">
              {{ row.expireDate }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="掺兑目标" min-width="170" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.kind === 'blend'">
              {{ row.targetBrandName || '-' }} · {{ row.targetBatchId || '-' }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="shiftType" label="班次" width="80" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="提交时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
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

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="回退烟丝详情" width="820px" destroy-on-close>
      <div v-if="detail" class="detail-wrap">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="类型">
            {{ kindLabel(detail.kind) }}
          </el-descriptions-item>
          <el-descriptions-item label="牌号">{{ detail.brandName || detail.brandId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="批次号">{{ detail.batchId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="类别">{{ detail.boxType || '-' }}</el-descriptions-item>
          <el-descriptions-item label="总数量">{{ detail.totalCount || 0 }} 箱</el-descriptions-item>
          <el-descriptions-item label="总重量">{{ formatWeight(detail.totalWeight) }} kg</el-descriptions-item>
          <el-descriptions-item label="退库日期">{{ detail.returnDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="过期日期">{{ detail.expireDate || '-' }}</el-descriptions-item>
          <el-descriptions-item v-if="detail.kind === 'blend'" label="目标牌号">
            {{ detail.targetBrandName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item v-if="detail.kind === 'blend'" label="目标批次">
            {{ detail.targetBatchId || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="班次">{{ detail.shiftType || '-' }}</el-descriptions-item>
          <el-descriptions-item label="操作人">{{ detail.operator || '-' }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ formatTime(detail.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ detail.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-box-title">箱子明细（{{ (detail.boxes || []).length }} 箱）</div>
        <el-table :data="detail.boxes || []" size="small" border max-height="320">
          <el-table-column type="index" label="#" width="60" />
          <el-table-column prop="batchId" label="批次号" min-width="150" />
          <el-table-column prop="boxNo" label="箱号" min-width="120" />
          <el-table-column prop="weight" label="重量(kg)" width="120">
            <template #default="{ row }">{{ formatWeight(row.weight) }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getReturnTobaccoPage,
  getReturnTobaccoDetail,
  deleteReturnTobacco,
  getTobaccoAll
} from '@/api/table/returnTobacco'

const query = reactive({
  kind: '',
  brandId: '',
  boxType: '',
  keyword: '',
  pageNum: 1,
  pageSize: 10
})

const list = ref([])
const total = ref(0)
const loading = ref(false)

const brandOptions = ref([])

const detailVisible = ref(false)
const detail = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getReturnTobaccoPage(query)
    list.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const loadBrands = async () => {
  try {
    const res = await getTobaccoAll()
    const data = Array.isArray(res.data) ? res.data : []
    brandOptions.value = data
      .map((item) => ({
        value: item.batchNumber,
        label: item.gradeName || item.batchNumber
      }))
      .filter((item) => item.value)
  } catch (e) {
    brandOptions.value = []
  }
}

const handleSearch = () => {
  query.pageNum = 1
  fetchData()
}

const handleReset = () => {
  query.kind = ''
  query.brandId = ''
  query.boxType = ''
  query.keyword = ''
  query.pageNum = 1
  fetchData()
}

const handleDetail = async (row) => {
  try {
    const res = await getReturnTobaccoDetail(row.id)
    detail.value = res.data || row
    detailVisible.value = true
  } catch (e) {
    // 错误已由拦截器提示
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该条回退烟丝记录吗？删除后不可恢复。', '提示', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  })
    .then(async () => {
      try {
        await deleteReturnTobacco(row.id)
        ElMessage.success('删除成功')
        fetchData()
      } catch (e) {
        // ignore
      }
    })
    .catch(() => {})
}

const kindLabel = (kind) => {
  if (kind === 'receive') return '接收'
  if (kind === 'blend') return '掺兑'
  if (kind === 'ship') return '退走'
  return kind || '-'
}

const kindTagType = (kind) => {
  if (kind === 'receive') return 'success'
  if (kind === 'blend') return 'warning'
  return 'info'
}

const formatWeight = (value) => {
  const num = Number(value || 0)
  return Number.isInteger(num) ? String(num) : num.toFixed(2)
}

const formatTime = (value) => {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 16)
}

const isExpired = (date) => {
  if (!date) return false
  const today = new Date()
  const pad = (v) => String(v).padStart(2, '0')
  const now = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  return String(date) < now
}

onMounted(() => {
  loadBrands()
  fetchData()
})
</script>

<style scoped>
.return-tobacco-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-card,
.table-card {
  border-radius: 8px;
}

.table-head {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 8px;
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

.detail-box-title {
  margin: 16px 0 10px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
</style>
