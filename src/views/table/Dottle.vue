<template>
  <div class="dottle-management">
    <!-- 顶部统计和操作栏 -->
    <div class="top-bar">
      <div class="stats-overview">
        <div class="stat-item">
          <div class="stat-value">{{ overview.totalBatches }}</div>
          <div class="stat-label">总批次</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ overview.totalBags }}袋</div>
          <div class="stat-label">总袋数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ overview.totalWeight }}kg</div>
          <div class="stat-label">总重量</div>
        </div>
        <div class="stat-item warning">
          <div class="stat-value">{{ overview.expiringBatches }}</div>
          <div class="stat-label">即将过期</div>
        </div>
      </div>
      
      <div class="action-buttons">
        <el-button type="primary" @click="openReceiveForm">烟丝接收</el-button>
      </div>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <div class="filter-group">
        <label>牌号筛选：</label>
        <el-select v-model="filters.brandId" clearable placeholder="全部牌号" style="width: 160px" @change="loadBatchData">
          <el-option label="全部牌号" value="" />
          <el-option v-for="brand in brands" :key="brand.id" :label="brand.gradeName" :value="brand.batchNumber" />
        </el-select>
      </div>
      
      <div class="filter-group">
        <label>状态筛选：</label>
        <el-select v-model="filters.status" clearable placeholder="全部状态" style="width: 130px" @change="loadBatchData">
          <el-option label="全部状态" value="" />
          <el-option label="正常" value="normal" />
          <el-option label="预警" value="warning" />
          <el-option label="过期" value="expired" />
        </el-select>
      </div>
      
      <div class="filter-group">
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- 批次列表 - 表格布局 -->
    <div class="batch-table-section">
      <div class="section-header">
        <h3>批次库存列表</h3>
        <div class="table-controls">
          <div class="sort-options">
            <span class="sort-label">排序：</span>
            <button 
              :class="['sort-btn', sortField === 'receive_date' ? 'active' : '']"
              @click="changeSort('receive_date')"
            >
              剥制日期 {{ sortField === 'receive_date' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
            <button 
              :class="['sort-btn', sortField === 'days_remaining' ? 'active' : '']"
              @click="changeSort('days_remaining')"
            >
              剩余天数 {{ sortField === 'days_remaining' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
          </div>
        </div>
      </div>

      <div class="table-container">
        <table class="batch-table">
          <thead>
            <tr>
              <th>批次号</th>
              <th>牌号</th>
              <th>剥制日期</th>
              <th>过期日期</th>
              <th>剩余袋数</th>
              <th>剩余重量</th>
              <th>剩余天数</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="batch in batchList" :key="batch.id" :class="getStatusClass(batch.status)">
              <td class="batch-id">{{ batch.batchId }}</td>
              <td>{{ batch.brandName }}</td>
              <td>{{ formatDate(batch.receiveDate) }}</td>
              <td>{{ formatDate(batch.expireDate) }}</td>
              <td>{{ batch.remainingBags }}</td>
              <td>{{ batch.remainingWeight }}kg</td>
              <td>
                <span class="days-remaining" :class="{'warning': batch.daysRemaining <= 3, 'danger': batch.daysRemaining <= 3}">
                  {{ batch.daysRemaining }}天
                </span>
              </td>
              <td>
                <span class="status-badge">{{ getStatusText(batch.status) }}</span>
              </td>
              <td class="action-cell">
                <div class="table-actions">
                  <el-button link type="success" @click="openBlendForBatch(batch)">掺兑</el-button>
                  <el-button link type="primary" @click="openEditForm(batch)">编辑</el-button>
                  <el-button link type="primary" @click="viewBatchDetail(batch)">详情</el-button>
                  <el-button link type="danger" :loading="deletingBatchId === batch.id" @click="removeBatch(batch)">删除</el-button>
                  <el-button link type="warning" @click="exportBatchWord(batch)">导出</el-button>
                </div>
              </td>
            </tr>
            <tr v-if="batchList.length === 0">
              <td colspan="9" class="empty-cell">
                <div class="empty-state">
                  <div class="empty-text">暂无批次数据</div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- 表格分页 -->
      <div class="table-pagination" v-if="batchList.length > 0">
        <div class="pagination-info">
          显示 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, totalItems) }} 条，共 {{ totalItems }} 条
        </div>
        <div class="pagination-controls">
          <button 
            class="pagination-btn" 
            :disabled="currentPage === 1" 
            @click="changePage(currentPage - 1)"
          >
            上一页
          </button>
          <div class="page-numbers">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              :class="['page-btn', page === currentPage ? 'active' : '']"
              @click="changePage(page)"
            >
              {{ page }}
            </button>
          </div>
          <button 
            class="pagination-btn" 
            :disabled="currentPage === totalPages" 
            @click="changePage(currentPage + 1)"
          >
            下一页
          </button>
        </div>
        <div class="page-size-selector">
          <label>每页显示：</label>
          <select v-model="pageSize" @change="changePageSize">
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 操作记录 -->
    <div class="operation-section">
      <div class="section-header">
        <h3>最近操作记录</h3>
        <el-button @click="loadOperationData">刷新</el-button>
      </div>
      
      <div class="operation-list">
        <div v-for="record in recentOperations" :key="record.id" class="operation-item">
          <div class="operation-info">
            <div class="operation-main">
              <span class="batch-id">{{ record.batchIdStr }} {{ record.brandName }}</span>
              <span class="operation-type">{{ getOperationTypeText(record.operationType) }}</span>
            </div>
            <div class="operation-details">
              <span class="quantity">{{ record.bagsUsed }}袋 {{ record.weightUsed }}kg</span>
              <span class="operator">{{ record.operator }}</span>
              <span class="time">{{ formatDateTime(record.operationTime) }}</span>
            </div>
          </div>
        </div>
        
        <div v-if="recentOperations.length === 0" class="empty-state">
          <div class="empty-text">暂无操作记录</div>
        </div>
      </div>
    </div>

    <div v-if="showReceiveForm" class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ editingBatchId ? '编辑接收记录' : '烟丝接收' }}</h3>
            <button class="modal-close" @click="closeReceiveForm">×</button>
          </div>
          
          <div class="modal-body">
            <form @submit.prevent="submitReceiveForm" class="receive-form">
              <div class="form-group">
                <label class="form-label">牌号选择 <span class="required">*</span></label>
                <select v-model="receiveForm.brandId" required @change="generateBatchId">
                  <option value="">请选择牌号</option>
                  <option v-for="brand in brands" :key="brand.batchNumber" :value="brand.batchNumber">
                    {{ brand.gradeName }}
                  </option>
                </select>
              </div>
              
              <div class="form-group">
                <label class="form-label">批次号</label>
                <input type="text" v-model="receiveForm.batchId" readonly class="form-input">
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">剥制日期 <span class="required">*</span></label>
                  <input type="date" v-model="receiveForm.receiveDate" required class="form-input" @change="calculateExpireDate">
                </div>
                <div class="form-group">
                  <label class="form-label">过期日期</label>
                  <input type="date" v-model="receiveForm.expireDate" readonly class="form-input">
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">总袋数 <span class="required">*</span></label>
                  <input type="number" v-model="receiveForm.totalBags" required min="1" class="form-input" @change="updateRemaining">
                </div>
                <div class="form-group">
                  <label class="form-label">总重量(kg) <span class="required">*</span></label>
                  <input type="number" v-model="receiveForm.totalWeight" required step="0.01" min="0" class="form-input" @change="updateRemaining">
                </div>
              </div>

              <!-- 逐袋称重录入（递减法）-->
              <div class="form-group">
                <label class="form-label">逐袋称重（递减法：取出每袋后秤上剩余重量）</label>
                <table class="bags-table">
                  <thead>
                    <tr>
                      <th>袋序号</th>
                      <th>箱号</th>
                      <th>取出后剩余(kg)</th>
                      <th>剥制日期</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(bag, idx) in receiveForm.bags" :key="idx">
                      <td>{{ idx + 1 }}</td>
                      <td><input type="number" v-model="bag.boxNo" min="1" class="bags-input" style="width:60px" /></td>
                      <td><input type="number" v-model="bag.remainKg" step="0.01" min="0" class="bags-input" style="width:100px" /></td>
                      <td><input type="date" v-model="bag.peelDate" class="bags-input" style="width:140px" /></td>
                      <td><button type="button" class="btn-remove-bag" @click="removeBagRow(idx)">删除</button></td>
                    </tr>
                  </tbody>
                </table>
                <button type="button" class="btn-add-bag" @click="addBagRow">+ 添加一袋</button>
                <div class="bags-tip">净重 = 总重量 - 各次剩余递减，末条剩余为包装皮重则不计入净重</div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">最后剩余类型</label>
                  <select v-model="receiveForm.lastRemainType" class="form-input">
                    <option value="packaging">包装皮重（不计入烟丝净重）</option>
                    <option value="lastbag">最后一袋烟丝（计入净重）</option>
                    <option value="other">其他</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">最后剩余说明</label>
                  <input type="text" v-model="receiveForm.lastRemainNote" class="form-input" placeholder="如：纸箱+编织袋 约Xkg" />
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">班次 <span class="required">*</span></label>
                <div class="radio-group">
                  <label class="radio-option">
                    <input type="radio" v-model="receiveForm.shiftType" value="1" required>
                    <span class="radio-label">白班</span>
                  </label>
                  <label class="radio-option">
                    <input type="radio" v-model="receiveForm.shiftType" value="2">
                    <span class="radio-label">中班</span>
                  </label>
                </div>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-outline" @click="closeReceiveForm">取消</button>
                <button type="submit" class="btn btn-primary" :disabled="savingReceive">
                  {{ savingReceive ? '保存中...' : (editingBatchId ? '保存修改' : '保存记录') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
  
      <!-- 烟丝掺兑表单 -->
      <div v-if="showBlendForm" class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h3>烟丝掺兑</h3>
            <button class="modal-close" @click="showBlendForm = false">×</button>
          </div>
          
          <div class="modal-body">
            <form @submit.prevent="submitBlendForm" class="blend-form">
              <!-- <div class="form-group">
                <label class="form-label">选择批次 <span class="required">*</span></label>
                <select v-model="blendForm.batchId"  @change="onBatchSelect">
                  <option 
                    v-for="batch in availableBatches" 
                    :key="batch.id" 
                    :value="batch.id"
                    :disabled="batch.remainingBags <= 0"
                  >
                    {{ batch.batchId }} - {{ batch.brandName }} (剩{{ batch.remainingBags }}袋)
                  </option>
                </select>
              </div> -->
              
              <div v-if="selectedBatch" class="batch-info-card">
                <div class="info-row">
                  <span>牌号ID：</span>
                  <span>{{ selectedBatch.batchId }}</span>
                </div>
                <div class="info-row">
                  <span>牌号：</span>
                  <span>{{ selectedBatch.brandName }}</span>
                </div>
                <div class="info-row">
                  <span>剥制日期：</span>
                  <span>{{ formatDate(selectedBatch.receiveDate) }}</span>
                </div>
                <div class="info-row">
                  <span>剩余数量：</span>
                  <span>{{ selectedBatch.remainingBags }}袋 / {{ selectedBatch.remainingWeight }}kg</span>
                </div>
                <div class="info-row">
                  <span>状态：</span>
                  <span :class="['status-text', getStatusClass(selectedBatch.status)]">
                    {{ getStatusText(selectedBatch.status) }}
                  </span>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">掺兑袋数 <span class="required">*</span></label>
                  <input 
                    type="number" 
                    v-model="blendForm.bagsUsed" 
                    required 
                    min="1" 
                    :max="selectedBatch ? selectedBatch.remaining_bags : 0"
                    class="form-input"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">掺兑重量(kg) <span class="required">*</span></label>
                  <input 
                    type="number" 
                    v-model="blendForm.weightUsed" 
                    required 
                    step="0.01" 
                    min="0" 
                    :max="selectedBatch ? selectedBatch.remaining_weight : 0"
                    class="form-input"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">班次 <span class="required">*</span></label>
                <div class="radio-group">
                  <label class="radio-option">
                    <input type="radio" v-model="blendForm.shiftType" value="1" required>
                    <span class="radio-label">白班</span>
                  </label>
                  <label class="radio-option">
                    <input type="radio" v-model="blendForm.shiftType" value="2">
                    <span class="radio-label">中班</span>
                  </label>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">备注</label>
                <textarea v-model="blendForm.remark" class="form-textarea" placeholder="可选"></textarea>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-outline" @click="showBlendForm = false">取消</button>
                <button type="submit" class="btn btn-primary">确认掺兑</button>
              </div>
            </form>
          </div>
        </div>
      </div>
  
      <!-- 批次详情 -->
      <div v-if="showBatchDetail" class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h3>批次详情 - {{ selectedBatch ? selectedBatch.batchId : '' }}</h3>
            <button class="modal-close" @click="showBatchDetail = false">×</button>
          </div>
          
          <div class="modal-body">
            <div class="detail-section">
              <h4>基本信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>牌号：</label>
                  <span>{{ selectedBatch.brandName }}</span>
                </div>
                <div class="detail-item">
                  <label>剥制日期：</label>
                  <span>{{ formatDate(selectedBatch.receiveDate) }}</span>
                </div>
                <div class="detail-item">
                  <label>过期日期：</label>
                  <span>{{ formatDate(selectedBatch.expireDate) }}</span>
                </div>
                <div class="detail-item">
                  <label>总袋数/重量：</label>
                  <span>{{ selectedBatch.totalBags }}袋 / {{ selectedBatch.totalWeight }}kg</span>
                </div>
                <div class="detail-item">
                  <label>剩余袋数/重量：</label>
                  <span>{{ selectedBatch.remainingBags }}袋 / {{ selectedBatch.remainingWeight }}kg</span>
                </div>
                <div class="detail-item">
                  <label>状态：</label>
                  <span :class="['status-badge', getStatusClass(selectedBatch.status)]">
                    {{ getStatusText(selectedBatch.status) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>剩余天数：</label>
                  <span>{{ selectedBatch.daysRemaining }}天</span>
                </div>
                <div class="detail-item">
                  <label>操作人：</label>
                  <span>{{ selectedBatch.operator }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>逐袋明细（取袋记录）</h4>
              <el-table v-loading="loadingBags" :data="batchBags" border size="small" style="width:100%">
                <el-table-column label="编号" width="90">
                  <template #default="{ row }">
                    {{ row.boxNo ?? row.box_no }}-{{ row.bagInBox ?? row.bag_in_box }}
                  </template>
                </el-table-column>
                <el-table-column label="称重顺序" prop="seq" width="80" />
                <el-table-column label="袋前毛重(kg)" width="120">
                  <template #default="{ row }">
                    {{ row.grossBeforeKg ?? row.gross_before_kg }}
                  </template>
                </el-table-column>
                <el-table-column label="袋后毛重(kg)" width="120">
                  <template #default="{ row }">
                    {{ row.grossAfterKg ?? row.gross_after_kg }}
                  </template>
                </el-table-column>
                <el-table-column label="袋净重(kg)" width="110">
                  <template #default="{ row }">
                    <b>{{ row.bagWeightKg ?? row.bag_weight_kg }}</b>
                  </template>
                </el-table-column>
                <el-table-column label="剥制日期">
                  <template #default="{ row }">
                    {{ formatDate(row.peelDate ?? row.peel_date) }}
                  </template>
                </el-table-column>
                <el-table-column label="过期日期">
                  <template #default="{ row }">
                    {{ formatDate(row.expireDate ?? row.expire_date) }}
                  </template>
                </el-table-column>
                <el-table-column label="接收日期">
                  <template #default="{ row }">
                    {{ formatDate(row.receiveDate ?? row.receive_date) }}
                  </template>
                </el-table-column>
                <el-table-column label="班组" width="80">
                  <template #default="{ row }">
                    {{ row.shiftType ?? row.shift_type }}
                  </template>
                </el-table-column>
                <el-table-column label="操作人" width="100" prop="operator" />
              </el-table>
              <div v-if="batchBags.length === 0 && !loadingBags" class="empty-history">
                暂无袋明细（该批次可能未进行过取袋称重）
              </div>
            </div>

            <div class="detail-section">
              <h4>操作记录</h4>
              <div class="operation-history">
                <div v-for="record in batchOperations" :key="record.id" class="history-item">
                  <div class="history-time">{{ formatDateTime(record.operationTime) }}</div>
                  <div class="history-type" :class="getOperationTypeClass(record.operationType)">
                    {{ getOperationTypeText(record.operationType) }}
                  </div>
                  <div class="history-amount">{{ record.bagsUsed }}袋 / {{ record.weightUsed }}kg</div>
                  <div class="history-operator">{{ record.operator }}</div>
                </div>
                
                <div v-if="batchOperations.length === 0" class="empty-history">
                  暂无操作记录
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getTobaccoAll,
  getBatchList,
  getOperationList,
  saveDottle,
  updateDottle,
  deleteDottle,
  getBatchBags,
  exportDottleWord
} from '@/api/from/dottle'

// 数据状态
const batchList = ref([])
const recentOperations = ref([])
const brands = ref([])
const availableBatches = ref([])

// 筛选和排序
const filters = reactive({
  brandId: '',
  status: ''
})

const sortField = ref('receive_date')
const sortOrder = ref('asc')

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const totalItems = ref(0)

// 计算属性
const totalPages = computed(() => Math.ceil(totalItems.value / pageSize.value))

const visiblePages = computed(() => {
  const pages = []
  const maxVisiblePages = 5
  let startPage = Math.max(1, currentPage.value - Math.floor(maxVisiblePages / 2))
  let endPage = Math.min(totalPages.value, startPage + maxVisiblePages - 1)
  
  // 调整起始页，确保显示maxVisiblePages个页码
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1)
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }
  return pages
})

// 表单显示状态
const showReceiveForm = ref(false)
const showBlendForm = ref(false)
const showBatchDetail = ref(false)
const editingBatchId = ref(null)
const savingReceive = ref(false)
const deletingBatchId = ref(null)

// 表单数据
const receiveForm = reactive({
  brandId: '',
  batchId: '',
  receiveDate: '',
  expireDate: '',
  totalBags: '',
  totalWeight: '',
  remainingBags: '',
  remainingWeight: '',
  shiftType: '1',
  operator: '当前用户',
  remark: '',
  bags: [],           // 逐袋称重 [{boxNo, remainKg, peelDate}]
  lastRemainType: 'packaging',
  lastRemainNote: ''
})

const blendForm = reactive({
  batchId: '',
  bagsUsed: '',
  weightUsed: '',
  shiftType: '1',
  remark: '',
  operator: '当前用户'
})

// 选中的批次
const selectedBatch = ref(null)
const batchOperations = ref([])
const batchBags = ref([])
const loadingBags = ref(false)

// 概览数据
const overview = reactive({
  totalBatches: 0,
  totalBags: 0,
  totalWeight: 0,
  expiringBatches: 0
})

// 方法
const loadBatchData = async () => {
  try {
    const params = {
      brandId: filters.brandId,
      status: filters.status,
      sortField: sortField.value,
      sortOrder: sortOrder.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    const response = await getBatchList(params)
    batchList.value = response.data.list
    totalItems.value = response.data.total
    
    // 更新概览数据
    updateOverview()
  } catch (error) {
    console.error('加载批次数据失败:', error)
  }
}

const changePage = (page) => {
  currentPage.value = page
  loadBatchData()
}

const changePageSize = () => {
  currentPage.value = 1
  loadBatchData()
}

// 生成单个标识单HTML片段（作为外层表格的一个单元格内容）
// boxNo: 第几箱（对应 dottle_bag.box_no）
// bagInBox: 该箱内第几袋（对应 dottle_bag.bag_in_box）
// weightHint: 无袋明细时，该袋的估算重量（kg）
const buildLabelHtml = (batch, bag, index, weightHint, boxNo, bagInBox) => {
  const brandName = batch.brandName || batch.brandId || ''
  const bagWeight = bag ? (bag.bagWeightKg ?? bag.bag_weight_kg ?? '') : (weightHint ?? '')
  const peelDate = bag ? formatDate(bag.peelDate || bag.peel_date) : formatDate(batch.receiveDate)
  const expireDate = bag ? formatDate(bag.expireDate || bag.expire_date) : formatDate(batch.expireDate)
  const receiveDate = bag ? formatDate(bag.receiveDate || bag.receive_date) : formatDate(batch.receiveDate)
  const shiftType = bag ? (bag.shiftType || bag.shift_type || '') : (batch.shiftType || '')
  // 编号 = 箱号-袋号
  const no = boxNo || 1
  const inBox = bagInBox || (index + 1)
  const labelNo = `${no}-${inBox}`

  return `
    <div style="text-align:center; font-size:16px; font-weight:bold; margin-bottom:6px;">残烟丝标识单</div>
    <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
      <span>编号：（${labelNo}）</span>
      <span>标识联</span>
    </div>
    <table style="width:100%; border-collapse:collapse; font-size:11px;" border="1">
      <tr>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">牌号</th>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">重量(kg)</th>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">剥制日期</th>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">过期日期</th>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">接收日期</th>
        <th style="border:1px solid #000; padding:3px; text-align:center; background:#f0f0f0;">班组</th>
      </tr>
      <tr>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center; height:26px;">${brandName}</td>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center;">${bagWeight}</td>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center;">${peelDate}</td>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center;">${expireDate}</td>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center;">${receiveDate}</td>
        <td style="border:1px solid #000; padding:8px 2px; text-align:center;">${shiftType}</td>
      </tr>
    </table>
  `
}

// 把标识单数组排版成两列布局：每行左右两个，每页12个（每列6个）
const layoutLabels = (labels) => {
  const PER_PAGE = 12 // 每页12个，即每列6个
  const ROWS_PER_PAGE = 6 // 每页6行
  let html = ''

  for (let pageStart = 0; pageStart < labels.length; pageStart += PER_PAGE) {
    const pageLabels = labels.slice(pageStart, pageStart + PER_PAGE)
    let rowsHtml = ''
    for (let r = 0; r < ROWS_PER_PAGE; r++) {
      const left = pageLabels[r] || ''
      const right = pageLabels[r + ROWS_PER_PAGE] || ''
      rowsHtml += `
        <tr>
          <td style="width:50%; vertical-align:top; padding:0 6px 18px 6px; border:none;">${left}</td>
          <td style="width:50%; vertical-align:top; padding:0 6px 18px 6px; border:none;">${right}</td>
        </tr>
      `
    }
    html += `<table style="width:100%; border-collapse:collapse;">${rowsHtml}</table>`
    // 每页结束后插入分页符
    if (pageStart + PER_PAGE < labels.length) {
      html += '<div style="page-break-after: always;"></div>'
    }
  }
  return html
}

// 生成Word文档（HTML方式，无需后端）
const generateWordDoc = (title, labels) => {
  const labelsHtml = layoutLabels(labels)
  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4; margin: 1.5cm; }
        body { font-family: "宋体", SimSun, serif; font-size: 12px; }
      </style>
    </head>
    <body>${labelsHtml}</body>
    </html>
  `
  const blob = new Blob(['\ufeff', html], {
    type: 'application/msword'
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${title}.doc`
  link.click()
  URL.revokeObjectURL(link.href)
}

// 计算每袋估算重量（无袋明细时兜底）
const estimateBagWeight = (batch) => {
  const bags = parseInt(batch.totalBags || batch.remainingBags || 1) || 1
  const net = parseFloat(batch.netWeightKg ?? batch.net_weight_kg)
  const total = parseFloat(batch.totalWeight)
  const weight = !isNaN(net) && net > 0 ? net : total
  if (isNaN(weight) || weight <= 0) return ''
  return (weight / bags).toFixed(2)
}

// 收集一个批次的所有标识单HTML
const collectBatchLabels = (batch, bags) => {
  const labels = []
  if (bags && bags.length > 0) {
    bags.forEach((bag, i) => {
      // 从袋数据提取箱号和袋号（兼容驼峰/下划线）
      const boxNo = bag.boxNo ?? bag.box_no ?? ''
      const bagInBox = bag.bagInBox ?? bag.bag_in_box ?? ''
      labels.push(buildLabelHtml(batch, bag, i, '', boxNo, bagInBox))
    })
  } else {
    // 无袋明细时，按总袋数生成，编号=1-1, 1-2, 1-3...（都在第1箱）
    const bagCount = batch.totalBags || batch.remainingBags || 1
    const estWeight = estimateBagWeight(batch)
    for (let i = 0; i < bagCount; i++) {
      labels.push(buildLabelHtml(batch, null, i, estWeight, 1, i + 1))
    }
  }
  return labels
}

// 按批次号导出残烟丝标识单Word（前端生成，两列布局）
const exportBatchWord = async (batch) => {
  try {
    // 获取袋明细（含箱号/袋号）
    let bags = []
    try {
      const res = await getBatchBags(batch.id)
      bags = res.data || []
    } catch (e) {
      console.log('袋明细接口不可用，使用批次信息生成', e)
    }
    const labels = collectBatchLabels(batch, bags)
    generateWordDoc(`残烟丝标识单_${batch.batchId}_${batch.brandName || ''}`, labels)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出Word失败:', error)
    ElMessage.error('导出失败')
  }
}

const loadOperationData = async () => {
    try {
      // 调用API获取最近操作记录
       recentOperations.value = await (await getOperationList()).data
       console.log(recentOperations.value)
    } catch (error) {
      console.error('加载操作记录失败:', error)
    }
  }
  
const updateOverview = () => {
  overview.totalBatches = batchList.value.length
  overview.totalBags = batchList.value.reduce((sum, batch) => sum + batch.remainingBags, 0)
  overview.totalWeight = batchList.value.reduce((sum, batch) => sum + parseFloat(batch.remainingWeight), 0)
  overview.expiringBatches = batchList.value.filter(batch => batch.status === 'warning').length
}
  
const resetFilters = () => {
  filters.brandId = ''
  filters.status = ''
  loadBatchData()
}

const changeSort = (field) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'asc'
  }
  loadBatchData()
}

const getStatusClass = (status) => {
  const statusMap = {
    'normal': 'status-normal',
    'warning': 'status-warning', 
    'expired': 'status-expired'
  }
  return statusMap[status] || ''
}

const getStatusText = (status) => {
  const statusMap = {
    'normal': '正常',
    'warning': '预警',
    'expired': '过期'
  }
  return statusMap[status] || ''
}

const getOperationTypeClass = (type) => {
  const typeMap = {
    '1': 'type-receive',
    '2': 'type-blend',
    '3': 'type-return'
  }
  return typeMap[type] || ''
}

const getOperationTypeText = (type) => {
  const typeMap = {
    '1': '接收',
    '2': '掺兑', 
    '3': '退走'
  }
  return typeMap[type] || ''
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

  // const formatTime = (dateTimeString) => {
  //   if (!dateTimeString) return '-'
  //   return new Date(dateTimeString).toLocaleTimeString('zh-CN', { 
  //     hour: '2-digit', 
  //     minute: '2-digit' 
  //   })
  // }
  
  const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return '-'
  const match = dateTimeString.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):\d{2}/)
  return match ? `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}` : '-'
}
  
  // const getBatchId = (batchId) => {
  //   // 根据批次ID获取批次号
  //   const batch = batchList.value.find(b => b.id === batchId)
  //   return batch ? batch.batch_id : batchId
  // }
  
  // 接收表单相关方法
  const formatDateInput = (value) => {
    if (!value) return ''
    return String(value).slice(0, 10)
  }

  const todayInput = () => {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${now.getFullYear()}-${month}-${day}`
  }

  const normalizeShiftType = (value) => {
    if (value === '白班' || value === '1') return '1'
    if (value === '中班' || value === '2') return '2'
    return value || '1'
  }

  const openReceiveForm = () => {
    resetReceiveForm()
    receiveForm.receiveDate = todayInput()
    calculateExpireDate()
    showReceiveForm.value = true
  }

  const closeReceiveForm = () => {
    showReceiveForm.value = false
    resetReceiveForm()
  }

  const openEditForm = (batch) => {
    editingBatchId.value = batch.id
    Object.assign(receiveForm, {
      brandId: batch.brandId,
      batchId: batch.batchId,
      receiveDate: formatDateInput(batch.receiveDate),
      expireDate: formatDateInput(batch.expireDate),
      totalBags: batch.totalBags,
      totalWeight: batch.totalWeight,
      remainingBags: batch.remainingBags,
      remainingWeight: batch.remainingWeight,
      shiftType: normalizeShiftType(batch.shiftType),
      operator: batch.operator || '当前用户',
      remark: ''
    })
    showReceiveForm.value = true
  }

  const generateBatchId = () => {
    if (!receiveForm.brandId) return
    
    const brand = brands.value.find(b => b.batchNumber === receiveForm.brandId)
    if (!brand) return
    
    const dateStr = todayInput().replace(/-/g, '')
    receiveForm.batchId = `${brand.batchNumber}${dateStr}`
  }
  
  const calculateExpireDate = () => {
    if (!receiveForm.receiveDate) return
    
    const receiveDate = new Date(receiveForm.receiveDate)
    const expireDate = new Date(receiveDate)
    expireDate.setDate(expireDate.getDate() + 30)
    
    receiveForm.expireDate = expireDate.toISOString().split('T')[0]
  }

  watch(
    () => receiveForm.receiveDate,
    () => calculateExpireDate()
  )
  
  const updateRemaining = () => {
    receiveForm.remainingBags = receiveForm.totalBags
    receiveForm.remainingWeight = receiveForm.totalWeight
  }
  
  // 添加一袋称重行
const addBagRow = () => {
  receiveForm.bags.push({
    boxNo: 1,
    remainKg: '',
    peelDate: receiveForm.receiveDate || ''
  })
}

// 删除一袋称重行
const removeBagRow = (idx) => {
  receiveForm.bags.splice(idx, 1)
}

const submitReceiveForm = async () => {
    try {
      if (!validateReceiveForm()) return

      savingReceive.value = true

      // 组装提交数据，过滤空的袋称重行
      const payload = {
        ...receiveForm,
        bags: receiveForm.bags
          .filter(b => b.remainKg !== '' && b.remainKg !== null && b.remainKg !== undefined)
          .map(b => ({
            boxNo: parseInt(b.boxNo) || 1,
            remainKg: parseFloat(b.remainKg),
            peelDate: b.peelDate || receiveForm.receiveDate
          }))
      }

      if (editingBatchId.value) {
        await updateDottle(editingBatchId.value, payload)
        ElMessage.success('批次修改成功')
      } else {
        await saveDottle(payload)
        ElMessage.success('接收记录保存成功')
      }

      closeReceiveForm()
      await loadBatchData()
      await loadOperationData()
    } catch (error) {
      // 请求层统一提示具体失败原因。
    } finally {
      savingReceive.value = false
    }
  }
  
  const validateReceiveForm = () => {
    if (!receiveForm.brandId) {
      ElMessage.warning('请选择牌号')
      return false
    }
    if (!receiveForm.receiveDate) {
      ElMessage.warning('请选择剥制日期')
      return false
    }
    if (!receiveForm.totalBags || receiveForm.totalBags <= 0) {
      ElMessage.warning('请输入正确的总袋数')
      return false
    }
    if (!receiveForm.totalWeight || receiveForm.totalWeight <= 0) {
      ElMessage.warning('请输入正确的总重量')
      return false
    }
    return true
  }
  
  const resetReceiveForm = () => {
    Object.assign(receiveForm, {
      brandId: '',
      batchId: '',
      receiveDate: '',
      expireDate: '',
      totalBags: '',
      totalWeight: '',
      remainingBags: '',
      remainingWeight: '',
      shiftType: '1',
      operator: '当前用户',
      remark: '',
      bags: [],
      lastRemainType: 'packaging',
      lastRemainNote: ''
    })
    editingBatchId.value = null
  }

  const removeBatch = async (batch) => {
    try {
      await ElMessageBox.confirm(
        `删除批次 ${batch.batchId} 后，该批次的接收、掺兑等操作记录也会一并删除。确定继续吗？`,
        '删除残烟丝批次',
        {
          confirmButtonText: '确定删除',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      deletingBatchId.value = batch.id
      await deleteDottle(batch.id)
      ElMessage.success('批次删除成功')
      if (batchList.value.length === 1 && currentPage.value > 1) {
        currentPage.value -= 1
      }
      await loadBatchData()
      await loadOperationData()
    } catch (error) {
      // 用户取消时无需提示，接口错误由请求层统一处理。
    } finally {
      deletingBatchId.value = null
    }
  }

  // 更新可用批次列表
const updateAvailableBatches = () => {
  availableBatches.value = batchList.value.filter(batch => 
    batch.remainingBags > 0 && batch.status !== 'expired' && batch.batchId === blendForm.batchId
  )
}
  
  // 掺兑表单相关方法
  const openBlendForBatch = (batch) => {
    console.log(batch)
    selectedBatch.value = batch
    blendForm.batchId = batch.batchId
    blendForm.brandId = batch.brandId
    blendForm.bagsUsed = ''
    blendForm.weightUsed = ''
    blendForm.shiftType = '2'
    blendForm.remark = ''
    // 更新可用批次列表
    updateAvailableBatches()
    showBlendForm.value = true
    console.log(blendForm.batchId)
  }
  
  const onBatchSelect = () => {
    console.log(blendForm.batchId)
    if (!blendForm.batchId) {
      selectedBatch.value = null
      return
    }
    
  }
  
  const submitBlendForm = async () => {
    try {
      // 验证表单
      if (!validateBlendForm()) return
      // let data = {
      //   batchId: blendForm.batchId,
      //   bagsUsed: 

      // }
      
      // 重置表单并关闭
      blendForm.batchId = ''
      blendForm.bagsUsed = ''
      blendForm.weightUsed = ''
      blendForm.remark = ''
      selectedBatch.value = null
      showBlendForm.value = false
      
      // 重新加载数据
      loadBatchData()
      loadOperationData()
      
      // 显示成功消息
      alert('掺兑记录保存成功！')
      
    } catch (error) {
      console.error('保存掺兑记录失败:', error)
      alert('保存失败，请重试！')
    }
  }
  
  const validateBlendForm = () => {
    if (!blendForm.batchId) {
      alert('请选择批次')
      return false
    }
    if (!blendForm.bagsUsed || blendForm.bagsUsed <= 0) {
      alert('请输入正确的掺兑袋数')
      return false
    }
    if (!blendForm.weightUsed || blendForm.weightUsed <= 0) {
      alert('请输入正确的掺兑重量')
      return false
    }
    
    // 验证数量不超过剩余量
    if (selectedBatch.value) {
      if (parseInt(blendForm.bagsUsed) > selectedBatch.value.remaining_bags) {
        alert(`掺兑袋数不能超过剩余${selectedBatch.value.remaining_bags}袋`)
        return false
      }
      if (parseFloat(blendForm.weightUsed) > selectedBatch.value.remaining_weight) {
        alert(`掺兑重量不能超过剩余${selectedBatch.value.remaining_weight}kg`)
        return false
      }
    }
    
    return true
  }
  
  // 批次详情相关方法
  const viewBatchDetail = async (batch) => {
    selectedBatch.value = batch
    batchBags.value = []
    showBatchDetail.value = true
    // 加载该批次的逐袋明细
    loadingBags.value = true
    try {
      const res = await getBatchBags(batch.id)
      batchBags.value = res.data || []
    } catch (e) {
      console.log('加载袋明细失败', e)
    } finally {
      loadingBags.value = false
    }
  }
// 初始化
onMounted(async () => {
  loadBatchData()
  loadOperationData()
  const tobaccoAll = await getTobaccoAll()
  brands.value = tobaccoAll.data
})
</script>

  
  <style scoped>
  .dottle-management {
    padding: 20px;
    background: #f5f5f5;
    min-height: 100vh;
  }
  
  /* 顶部统计和操作栏 */
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    margin-bottom: 20px;
  }
  
  .stats-overview {
    display: flex;
    gap: 30px;
  }
  
  .stat-item {
    text-align: center;
    padding: 10px 20px;
    border-right: 1px solid #eee;
  }
  
  .stat-item:last-child {
    border-right: none;
  }
  
  .stat-item.warning .stat-value {
    color: #ff6b35;
  }
  
  .stat-value {
    font-size: 24px;
    font-weight: bold;
    color: #333;
    margin-bottom: 5px;
  }
  
  .stat-label {
    font-size: 14px;
    color: #666;
  }
  
  .action-buttons {
    display: flex;
    gap: 15px;
  }
  
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .btn-primary {
    background: #1890ff;
    color: white;
  }
  
  .btn-primary:hover {
    background: #40a9ff;
  }
  
  .btn-secondary {
    background: #52c41a;
    color: white;
  }
  
  .btn-secondary:hover {
    background: #73d13d;
  }
  
  .btn-outline {
    background: white;
    border: 1px solid #d9d9d9;
    color: #666;
  }
  
  .btn-outline:hover {
    border-color: #1890ff;
    color: #1890ff;
  }
  
  /* 筛选区域 */
  .filter-section {
    display: flex;
    gap: 20px;
    align-items: end;
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    margin-bottom: 20px;
  }
  
  .filter-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .filter-group label {
    font-size: 14px;
    color: #666;
    font-weight: 500;
  }
  
  .filter-group select {
    padding: 8px 12px;
    border: 1px solid #d9d9d9;
    border-radius: 6px;
    font-size: 14px;
    min-width: 120px;
  }
  
  /* 批次列表 */
  .batch-list-section, .operation-section {
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    margin-bottom: 20px;
  }
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .section-header h3 {
    margin: 0;
    color: #333;
    font-size: 18px;
  }
  
  .sort-options {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .sort-label {
    font-size: 14px;
    color: #666;
  }
  
  .sort-btn {
    padding: 6px 12px;
    border: 1px solid #d9d9d9;
    background: white;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .sort-btn.active {
    border-color: #1890ff;
    color: #1890ff;
  }
  
  .sort-btn:hover {
    border-color: #1890ff;
  }
  
  .batch-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
  }
  
  .batch-card {
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    padding: 16px;
    transition: all 0.3s;
  }
  
  .batch-card:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  .batch-card.status-warning {
    border-left: 4px solid #f5a609;
  }
  
  .batch-card.status-expired {
    border-left: 4px solid #ff4d4f;
  }
  
  .batch-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  
  .batch-id {
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }
  
  .status-badge {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .batch-card.status-normal .status-badge {
    background: #f6ffed;
    color: #52c41a;
  }
  
  .batch-card.status-warning .status-badge {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  .batch-card.status-expired .status-badge {
    background: #fff2f0;
    color: #ff4d4f;
  }
  
  .batch-info {
    margin-bottom: 16px;
  }
  
  .info-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: 14px;
  }
  
  .info-row .label {
    color: #666;
  }
  
  .info-row .value {
    color: #333;
    font-weight: 500;
  }
  
  .batch-quantity {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
    padding: 12px;
    background: #fafafa;
    border-radius: 6px;
  }
  
  .quantity-item {
    text-align: center;
  }
  
  .quantity-value {
    font-size: 18px;
    font-weight: bold;
    color: #333;
    margin-bottom: 4px;
  }
  
  .quantity-label {
    font-size: 12px;
    color: #666;
  }
  
  .batch-actions {
    display: flex;
    gap: 10px;
  }
  
  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid #d9d9d9;
    background: white;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .action-btn:hover {
    border-color: #1890ff;
    color: #1890ff;
  }
  
  .blend-btn:hover {
    border-color: #52c41a;
    color: #52c41a;
  }
  
  /* 操作记录 */
  .operation-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .operation-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid #f0f0f0;
    border-radius: 6px;
    transition: all 0.3s;
  }
  
  .operation-item:hover {
    background: #fafafa;
  }
  
  .operation-info {
    flex: 1;
  }
  
  .operation-main {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
  }
  
  .batch-id {
    font-weight: 500;
    color: #333;
  }
  
  .operation-type {
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 10px;
  }
  
  .operation-type.type-receive {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  .operation-type.type-blend {
    background: #f6ffed;
    color: #52c41a;
  }
  
  .operation-type.type-return {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  .operation-details {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #666;
  }
  
  .quantity {
    font-weight: 500;
  }
  
  /* 模态框 */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }
  
  .modal-content {
    background: white;
    border-radius: 8px;
    width: 100%;
    max-width: 1000px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 8px 30px rgba(0,0,0,0.2);
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .modal-header h3 {
    margin: 0;
    color: #333;
  }
  
  .modal-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #999;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .modal-close:hover {
    color: #666;
  }
  
  .modal-body {
    padding: 20px;
  }
  
  /* 表单样式 */
  .receive-form, .blend-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .form-label {
    font-weight: 500;
    color: #333;
  }
  
  .required {
    color: #ff4d4f;
  }
  
  .form-input, .form-textarea, select {
    padding: 10px 12px;
    border: 1px solid #d9d9d9;
    border-radius: 6px;
    font-size: 14px;
    transition: all 0.3s;
  }
  
  .form-input:focus, .form-textarea:focus, select:focus {
    border-color: #1890ff;
    outline: none;
    box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
  }
  
  .form-textarea {
    resize: vertical;
    min-height: 80px;
  }
  
  .form-row {
    display: flex;
    gap: 20px;
  }
  
  .form-row .form-group {
    flex: 1;
  }

  .bags-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
  }

  .bags-table th, .bags-table td {
    border: 1px solid #d9d9d9;
    padding: 6px 8px;
    text-align: center;
    font-size: 13px;
  }

  .bags-table th {
    background: #fafafa;
    font-weight: 500;
  }

  .bags-input {
    padding: 6px 8px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    font-size: 13px;
  }

  .bags-input:focus {
    border-color: #1890ff;
    outline: none;
  }

  .btn-add-bag {
    padding: 6px 16px;
    border: 1px dashed #1890ff;
    background: #f0f7ff;
    color: #1890ff;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
  }

  .btn-remove-bag {
    padding: 4px 10px;
    border: none;
    background: #fff1f0;
    color: #ff4d4f;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  }

  .bags-tip {
    font-size: 12px;
    color: #999;
    margin-top: 6px;
  }
  
  .radio-group {
    display: flex;
    gap: 20px;
  }
  
  .radio-option {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  
  .radio-option input[type="radio"] {
    margin: 0;
  }
  
  .radio-label {
    font-size: 14px;
  }
  
  .form-actions {
    display: flex;
    gap: 15px;
    justify-content: flex-end;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;
  }
  
  /* 批次信息卡片 */
  .batch-info-card {
    background: #fafafa;
    border-radius: 6px;
    padding: 16px;
    margin-bottom: 16px;
  }
  
  .batch-info-card .info-row {
    margin-bottom: 8px;
  }
  
  .status-text {
    padding: 2px 6px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .status-text.status-normal {
    background: #f6ffed;
    color: #52c41a;
  }
  
  .status-text.status-warning {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  .status-text.status-expired {
    background: #fff2f0;
    color: #ff4d4f;
  }
  
  /* 详情页面 */
  .detail-section {
    margin-bottom: 30px;
  }
  
  .detail-section h4 {
    margin: 0 0 16px 0;
    color: #333;
    font-size: 16px;
  }
  
  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .detail-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .detail-item label {
    color: #666;
  }
  
  .operation-history {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .history-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: #fafafa;
    border-radius: 6px;
    font-size: 14px;
  }
  
  .history-time {
    color: #666;
    width: 140px;
  }
  
  .history-type {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .history-type.type-receive {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  .history-type.type-blend {
    background: #f6ffed;
    color: #52c41a;
  }
  
  .history-type.type-return {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  .history-amount {
    font-weight: 500;
  }
  
  .history-operator {
    color: #666;
  }
  
  /* 空状态 */
  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #999;
  }
  
  .empty-text {
    font-size: 14px;
  }
  
  .empty-history {
    text-align: center;
    padding: 20px;
    color: #999;
    font-size: 14px;
  }
  
  /* 批次表格样式 */
.batch-table-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.table-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.table-actions {
  display: flex;
  gap: 10px;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.batch-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.batch-table th {
  background-color: #f5f7fa;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 1px solid #e0e6ed;
  white-space: nowrap;
}

.batch-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
}

.batch-table tr:hover {
  background-color: #f8f9fa;
}

.batch-table tr.status-warning {
  background-color: #fbdea1;
}

.batch-table tr.status-warning:hover {
  background-color: #ffefd2;
}

.batch-table tr.status-expired {
  background-color: #fff2f0;
}

.batch-table tr.status-expired:hover {
  background-color: #ffeae8;
}

.batch-id {
  font-weight: 600;
  color: #1890ff;
}

.days-remaining.warning {
  color: #fa8c16;
  font-weight: 600;
}

.days-remaining.danger {
  color: #f5222d;
  font-weight: 600;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
}

.status-normal .status-badge {
  background: #f6ffed;
  color: #52c41a;
}

.status-warning .status-badge {
  background: #fff7e6;
  color: #fa8c16;
}

.status-expired .status-badge {
  background: #fff2f0;
  color: #f5222d;
}

.action-cell {
  width: 260px;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.blend-btn:hover {
  border-color: #52c41a;
  color: #52c41a;
}

.edit-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.delete-btn:hover {
  border-color: #f5222d;
  color: #f5222d;
}

.empty-cell {
  text-align: center;
  padding: 40px 20px;
}

/* 表格分页样式 */
.table-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.pagination-info {
  color: #666;
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:disabled {
  color: #ccc;
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.pagination-btn:not(:disabled):hover {
  border-color: #1890ff;
  color: #1890ff;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  border: 1px solid #d9d9d9;
  background: white;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-btn.active {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.page-btn:not(.active):hover {
  border-color: #1890ff;
  color: #1890ff;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.page-size-selector select {
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .batch-table th,
  .batch-table td {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .table-pagination {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .pagination-controls {
    justify-content: center;
  }
  
  .pagination-info,
  .page-size-selector {
    text-align: center;
  }
}
  </style>
