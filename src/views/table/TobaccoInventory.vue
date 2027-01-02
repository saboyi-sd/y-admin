<template>
  <div class="tobacco-inventory">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="title">膨化烟丝库存管理</h2>
      <div class="header-actions">
        <el-button type="success" @click="showAddDialog = true" :icon="Plus">
          添加数据
        </el-button>
        <el-button type="primary" @click="handleExport" :icon="Download">
          导出Excel
        </el-button>
      </div>
    </div>

    <!-- 筛选区域 -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-header">
        <h3>数据筛选</h3>
        <el-button type="text" @click="toggleFilter">
          {{ showAdvancedFilter ? '简化筛选' : '高级筛选' }}
        </el-button>
      </div>
      
      <el-form :model="filters" ref="filterForm" :inline="true">
        <!-- 基础筛选 -->
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        
        <el-form-item label="班次">
          <el-select
            v-model="filters.shift"
            placeholder="请选择班次"
            clearable
            style="width: 120px"
          >
            <el-option label="白班" value="白班" />
            <el-option label="中班" value="中班" />
            <el-option label="晚班" value="晚班" />
          </el-select>
        </el-form-item>

        <el-form-item label="班别">
          <el-select
            v-model="filters.classId"
            placeholder="全部班别"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.orgName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <!-- 高级筛选 -->
        <div v-if="showAdvancedFilter" class="advanced-filters">
          <el-form-item label="导出模式">
            <el-select
              v-model="filters.exportMode"
              placeholder="导出模式"
              style="width: 140px"
            >
              <el-option label="全部数据" value="all" />
              <el-option label="筛选结果" value="filtered" />
              <el-option label="当前页面" value="current" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item>
          <el-button type="primary" @click="handleFilter" :icon="Search">
            查询
          </el-button>
          <el-button @click="resetFilters" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 月度统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="color: #409EFF;">
                <el-icon><Box /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ monthlyStats.incomingCount }}</div>
                <div class="stat-label">本月来料(公斤)</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="color: #67C23A;">
                <el-icon><Reading /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ monthlyStats.dosingCount }}</div>
                <div class="stat-label">本月加料(公斤)</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="color: #E6A23C;">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ monthlyStats.balanceCount }}</div>
                <div class="stat-label">本月生产线加料(公斤)</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="color: #F56C6C;">
                <el-icon><Van /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ monthlyStats.pulledCount }}</div>
                <div class="stat-label">库存剩余(公斤)</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 数据表格 -->
    <el-card shadow="never" class="table-card">
      <div class="table-header">
        <div class="table-title">
          <span>库存数据列表</span>
          <el-tag v-if="filteredData.length > 0" type="info">
            共 {{ filteredData.length }} 条记录
          </el-tag>
        </div>
        <div class="table-actions">
          <el-button @click="saveAllData" type="warning" :loading="saving" :icon="DocumentChecked">
            {{ saving ? '保存中...' : '保存全部数据' }}
          </el-button>
        </div>
      </div>

      <el-table
      :data="filteredData"
      border
      stripe
      size="small"
      style="width: 100%"
      v-loading="loading"
      :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
    >
      <!-- 日期和班次 -->
      <el-table-column 
        prop="date" 
        label="日期" 
        width="120" 
        align="center"
        fixed="left"
      >
        <template #default="{ row }">
          <div class="date-cell">
            <span>{{ formatDisplayDate(row.date) }}</span>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column 
        prop="shift" 
        label="班次" 
        width="80" 
        align="center"
        fixed="left"
      >
        <template #default="{ row }">
          <el-tag 
            :type="getShiftTagType(row.shift)"
            effect="plain"
          >
            {{ row.shift }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="班别" prop="className" width="90" align="center" fixed="left">
        <template #default="{ row }">
          <el-tag type="info" effect="plain">{{ row.className || '-' }}</el-tag>
        </template>
      </el-table-column>

      <!-- 来料箱数 -->
      <el-table-column label="来料箱数" align="center" min-width="120">
        <el-table-column label="大箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.incomingLarge"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.incomingLarge }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.incomingSmall"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.incomingSmall }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 加料箱数 -->
      <el-table-column label="加料箱数" align="center" min-width="120">
        <el-table-column label="大箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.dosingLarge"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.dosingLarge }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.dosingSmall"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.dosingSmall }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 结余料箱数 -->
      <el-table-column label="剩余未加" align="center" min-width="140">
        <el-table-column label="大箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.leftoverLarge"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.leftoverLarge }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.leftoverSmall"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.leftoverSmall }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 拉西库箱皮数 -->
      <el-table-column label="拉西库箱皮数" align="center" min-width="140">
        <el-table-column label="大箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.shellLargePulled"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.shellLargePulled }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小箱" width="80" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.shellSmallPulled"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.shellSmallPulled }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 退库烟丝 -->
      <el-table-column label="退库烟丝" align="center" min-width="250">
        <el-table-column label="类别" width="90" align="center">
          <template #default="{ row }">
            <el-select
              v-if="row.isNew"
              v-model="row.returnType"
              size="small"
              @change="handleDataChange(row)"
            >
              <el-option label="木箱" value="木箱" />
              <el-option label="纸箱" value="纸箱" />
            </el-select>
            <span v-else>{{ row.returnType || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="80" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.returnCount"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.returnCount ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="重量(kg)" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.returnWeight"
              :min="0"
              :max="999999"
              :precision="2"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.returnWeight ?? '-' }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 结余箱皮数 -->
      <el-table-column label="结余箱皮" align="center" min-width="140">
        <el-table-column label="大箱" width="90" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.shellBalanceLarge"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.shellBalanceLarge }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小箱" width="80" align="center">
          <template #default="{ row }">
            <el-input-number
              v-if="row.isNew"
              v-model="row.shellBalanceSmall"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              @change="handleDataChange(row)"
              placeholder="0"
            />
            <span v-else>{{ row.shellBalanceSmall }}</span>
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column 
        label="操作" 
        width="150" 
        align="center" 
        fixed="right"
      >
        <template #default="{ row }">
          <div class="action-buttons">
            <template v-if="row.isNew">
              <el-button
                type="primary"
                size="small"
                @click="saveSingleRow(row)"
                :loading="row.saving"
              >
                保存
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="deleteRow(row)"
                :icon="Delete"
              >
                删除
              </el-button>
            </template>
            <template v-else>
              <el-button
                type="primary"
                size="small"
                link
                @click="openEditDialog(row)"
                :icon="Edit"
              >
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                link
                @click="deleteRow(row)"
                :icon="Delete"
              >
                删除
              </el-button>
            </template>
          </div>
        </template>
      </el-table-column>
    </el-table>


      <!-- 分页 -->
      <div class="pagination-container" v-if="pagination.total > 0">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageChange"
          @current-change="handlePageChange"
        />
      </div>

      <!-- 空状态 -->
      <div class="empty-state" v-if="filteredData.length === 0 && !loading">
        <el-empty description="暂无数据">
          <el-button type="primary" @click="showAddDialog = true">
            添加数据
          </el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 添加数据对话框 -->
    <el-dialog
      v-model="showAddDialog"
      title="添加数据"
      width="500px"
      @close="resetAddForm"
    >
      <el-form
        :model="addForm"
        :rules="addFormRules"
        ref="addFormRef"
        label-width="100px"
      >
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="addForm.date"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        
        <el-form-item label="班次" prop="shift">
          <el-select
            v-model="addForm.shift"
            placeholder="请选择班次"
            style="width: 100%"
          >
            <el-option label="白班" value="白班" />
            <el-option label="中班" value="中班" />
            <el-option label="晚班" value="晚班" />
          </el-select>
        </el-form-item>

        <el-form-item label="班别" prop="classId">
          <el-select v-model="addForm.classId" placeholder="请选择班别" style="width: 100%">
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.orgName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="confirmAddData" :loading="addingData">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showEditDialog"
      title="编辑膨化烟丝记录"
      width="620px"
      @close="resetEditForm"
    >
      <el-form
        :model="editForm"
        :rules="editFormRules"
        ref="editFormRef"
        label-width="110px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="日期" prop="date">
              <el-date-picker
                v-model="editForm.date"
                type="date"
                placeholder="选择日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班次" prop="shift">
              <el-select v-model="editForm.shift" style="width: 100%">
                <el-option label="白班" value="白班" />
                <el-option label="中班" value="中班" />
                <el-option label="晚班" value="晚班" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="班别" prop="classId">
          <el-select v-model="editForm.classId" style="width: 100%">
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.orgName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="来料大箱" prop="incomingLarge">
              <el-input-number v-model="editForm.incomingLarge" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="来料小箱" prop="incomingSmall">
              <el-input-number v-model="editForm.incomingSmall" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="加料大箱" prop="dosingLarge">
              <el-input-number v-model="editForm.dosingLarge" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加料小箱" prop="dosingSmall">
              <el-input-number v-model="editForm.dosingSmall" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="拉西库大箱皮" prop="shellLargePulled">
              <el-input-number v-model="editForm.shellLargePulled" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拉西库小箱皮" prop="shellSmallPulled">
              <el-input-number v-model="editForm.shellSmallPulled" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="退库类别" prop="returnType">
              <el-select v-model="editForm.returnType" style="width: 100%">
                <el-option label="木箱" value="木箱" />
                <el-option label="纸箱" value="纸箱" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退库数量" prop="returnCount">
              <el-input-number v-model="editForm.returnCount" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="退库重量(kg)" prop="returnWeight">
              <el-input-number
                v-model="editForm.returnWeight"
                :min="0"
                :max="999999"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-alert
          title="保存后系统会按日期、班次顺序重新计算该记录及其后续库存。"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmEditData" :loading="editingData">
          保存修改
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getRecentTwentyDaysData,
  saveTobaccoInventory,
  updateTobaccoInventory,
  deleteTobaccoInventory
} from '@/api/from/tobaccoInventory'
import { getOrgOptions } from '@/api/user/userInfo'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import {
  Search,
  Refresh,
  Download,
  Plus,
  DocumentChecked,
  Delete,
  Edit
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showAdvancedFilter = ref(false)
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const addingData = ref(false)
const editingData = ref(false)
const addFormRef = ref()
const editFormRef = ref()
const classOptions = ref([])

// 筛选条件
const filters = reactive({
  dateRange: [],
  shift: '',
  classId: '',
  exportMode: 'filtered'
})

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 月度统计数据
const monthlyStats = reactive({
  incomingCount: 0,
  dosingCount: 0,
  balanceCount: 0,
  pulledCount: 0
})

// 添加数据表单
const addForm = reactive({
  date: '',
  shift: '',
  classId: ''
})

const editForm = reactive({
  id: null,
  date: '',
  shift: '',
  classId: null,
  incomingLarge: 0,
  incomingSmall: 0,
  dosingLarge: 0,
  dosingSmall: 0,
  shellLargePulled: 0,
  shellSmallPulled: 0,
  returnType: '木箱',
  returnCount: 0,
  returnWeight: 0
})

// 表单验证规则
const addFormRules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  shift: [{ required: true, message: '请选择班次', trigger: 'change' }],
  classId: [{ required: true, message: '请选择班别', trigger: 'change' }]
}

const editFormRules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  shift: [{ required: true, message: '请选择班次', trigger: 'change' }],
  classId: [{ required: true, message: '请选择班别', trigger: 'change' }]
}

// 查询数据
const rawData = ref([])

// 计算属性
const filteredData = computed(() => {
  let result = [...rawData.value]
  
  // 日期范围筛选
  if (filters.dateRange && filters.dateRange.length === 2) {
    const [startDate, endDate] = filters.dateRange
    result = result.filter(item => {
      return item.date >= startDate && item.date <= endDate
    })
  }
  
  // 班次筛选
  if (filters.shift) {
    result = result.filter(item => item.shift === filters.shift)
  }

  if (filters.classId) {
    result = result.filter(item => item.classId === filters.classId)
  }
  
  // 按日期降序和班次顺序排序，确保新数据在最上面
  result.sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date)
    if (dateCompare !== 0) return dateCompare
    
    // 班次顺序：白班 -> 中班 -> 晚班
    const shiftOrder = { '白班': 3, '中班': 2, '晚班': 1 }
    return shiftOrder[a.shift] - shiftOrder[b.shift]
  })
  
  // 更新分页总数
  pagination.total = result.length
  
  // 分页处理
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return result.slice(start, end)
})

// 方法
// 禁用未来日期
const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

// 格式化显示日期
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return ''
  
  // 如果已经是 YYYY-MM-DD 格式，直接返回
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr
  }
  
  // 如果是 MM.dd 格式，转换为 YYYY-MM-DD
  if (dateStr.match(/^\d{2}\.\d{2}$/)) {
    const [month, day] = dateStr.split('.')
    const currentYear = new Date().getFullYear()
    return `${currentYear}-${month}-${day}`
  }
  
  return dateStr
}

// 切换高级筛选
const toggleFilter = () => {
  showAdvancedFilter.value = !showAdvancedFilter.value
}

// 处理筛选
const handleFilter = () => {
  pagination.currentPage = 1
}

// 重置筛选
const resetFilters = () => {
  filters.dateRange = []
  filters.shift = ''
  filters.classId = ''
  pagination.currentPage = 1
}

// 处理分页变化
const handlePageChange = () => {
  // 分页变化时自动重新计算
}

// 处理数据变化
const handleDataChange = (row) => {
  // 自动计算相关字段
  calculateRowValues(row)
  
  row.modified = true
}

// 计算单行数据
const calculateRowValues = (row) => {
  // 这里实现复杂的计算逻辑
  
  // 获取上一条记录
  const prevRecord = getPreviousRecord(row)
  
  // 计算剩余未加
  if (prevRecord) {
    row.leftoverLarge = prevRecord.leftoverLarge + 
                         (row.incomingLarge || 0) - 
                         (row.dosingLarge || 0)
    row.leftoverSmall = prevRecord.leftoverSmall + 
                         (row.incomingSmall || 0) - 
                         (row.dosingSmall || 0)
  }
  
  // 计算结余箱皮数
  if (prevRecord) {
    row.shellBalanceLarge = prevRecord.shellBalanceLarge + 
                           (row.dosingLarge || 0) - 
                           (row.shellLargePulled || 0)
    row.shellBalanceSmall = prevRecord.shellBalanceSmall + 
                           (row.dosingSmall || 0) -
                           (row.shellSmallPulled || 0)
  }                
                          
}

// 获取上一条记录（按时间顺序）
const getPreviousRecord = (currentRow) => {
  const shiftOrder = { '白班': 1, '中班': 2, '晚班': 3 }
  const currentRank = shiftOrder[currentRow.shift] || 0
  const candidates = rawData.value
    .filter(item =>
      item.classId === currentRow.classId &&
      (item.date < currentRow.date ||
        (item.date === currentRow.date && (shiftOrder[item.shift] || 0) < currentRank))
    )
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date)
      return dateCompare || (shiftOrder[b.shift] || 0) - (shiftOrder[a.shift] || 0)
    })
  return candidates[0] || null
}

// 获取班次标签类型
const getShiftTagType = (shift) => {
  const typeMap = {
    '白班': 'primary',
    '中班': 'success',
    '晚班': 'warning'
  }
  return typeMap[shift] || 'info'
}

// 格式化计算值
const formatCalculatedValue = (value) => {
  return value == null || value === 0 ? '—' : value
}

// 检查值警告
const isValueWarning = (value) => {
  return value < 0 // 负值显示警告
}

// 重置添加表单
const resetAddForm = () => {
  addForm.date = ''
  addForm.shift = ''
  addForm.classId = ''
}

const openEditDialog = (row) => {
  Object.assign(editForm, {
    id: row.id,
    date: row.date,
    shift: row.shift,
    classId: row.classId,
    incomingLarge: row.incomingLarge || 0,
    incomingSmall: row.incomingSmall || 0,
    dosingLarge: row.dosingLarge || 0,
    dosingSmall: row.dosingSmall || 0,
    shellLargePulled: row.shellLargePulled || 0,
    shellSmallPulled: row.shellSmallPulled || 0,
    returnType: row.returnType || '木箱',
    returnCount: row.returnCount || 0,
    returnWeight: row.returnWeight || 0
  })
  showEditDialog.value = true
}

const resetEditForm = () => {
  Object.assign(editForm, {
    id: null,
    date: '',
    shift: '',
    classId: null,
    incomingLarge: 0,
    incomingSmall: 0,
    dosingLarge: 0,
    dosingSmall: 0,
    shellLargePulled: 0,
    shellSmallPulled: 0,
    returnType: '木箱',
    returnCount: 0,
    returnWeight: 0
  })
  editFormRef.value?.clearValidate()
}

const confirmEditData = async () => {
  if (!editFormRef.value) return
  try {
    const valid = await editFormRef.value.validate()
    if (!valid) return
    editingData.value = true
    await updateTobaccoInventory(editForm.id, editForm)
    ElMessage.success('修改成功，库存已重新计算')
    showEditDialog.value = false
    await loadInventoryData()
  } catch (error) {
    // 请求层统一提示具体失败原因。
  } finally {
    editingData.value = false
  }
}

// 确认添加数据
const confirmAddData = async () => {
  try {
    // 验证表单
    if (!addFormRef.value) return
    const valid = await addFormRef.value.validate()
    if (!valid) return
    
    addingData.value = true
    
    // 检查是否已存在相同日期和班次的记录
    const exists = rawData.value.some(
      item =>
        item.date === addForm.date &&
        item.shift === addForm.shift &&
        item.classId === addForm.classId
    )
    
    if (exists) {
      ElMessage.warning('该日期和班次的记录已存在')
      return
    }
    
    // 获取上一条记录用于计算
    const prevRecord = getPreviousRecord({
      date: addForm.date,
      shift: addForm.shift,
      classId: addForm.classId
    })
    const selectedClass = classOptions.value.find(item => item.id === addForm.classId)
    
    // 计算初始值
    const initialLleftoverLarge = prevRecord ? prevRecord.leftoverLarge : 0
    const initialLleftoverSmall = prevRecord ? prevRecord.leftoverSmall : 0
    const initialShellBalanceLarge = prevRecord ? prevRecord.shellBalanceLarge : 0
    const initialShellBalanceSmall = prevRecord ? prevRecord.shellBalanceSmall : 0
    
    // 添加新记录 - 插入到数组最前面
    const newRecord = {
      id: Date.now(),
      date: addForm.date,
      shift: addForm.shift,
      classId: addForm.classId,
      className: selectedClass?.orgName || '',
      incomingLarge: addForm.incomingLarge || 0,
      incomingSmall: addForm.incomingSmall || 0,
      dosingLarge: addForm.dosingLarge || 0,
      dosingSmall: addForm.dosingSmall || 0,
      leftoverLarge: initialLleftoverLarge,
      leftoverSmall: initialLleftoverSmall,
      shellLargePulled: addForm.shellLargePulled || 0,
      shellSmallPulled: addForm.shellSmallPulled || 0,
      shellBalanceLarge: initialShellBalanceLarge,
      shellBalanceSmall: initialShellBalanceSmall,
      returnType: '木箱',
      returnCount: 0,
      returnWeight: 0,
      saving: false,
      modified: true,
      isNew: true // 标记为新数据，可以编辑
    }
    
    // 计算新记录的值
    calculateRowValues(newRecord)
    
    // 使用 unshift 方法将新记录添加到数组开头（最上面）
    rawData.value.unshift(newRecord)
    
    ElMessage.success('数据添加成功')
    showAddDialog.value = false
    
  } catch (error) {
    ElMessage.error('添加数据失败')
    console.error('添加数据失败:', error)
  } finally {
    addingData.value = false
  }
}

// 保存单行数据
const saveSingleRow = async (row) => {
  try {
    row.saving = true
    await saveTobaccoInventory(row)
    row.modified = false
    ElMessage.success('保存成功')
    await loadInventoryData()
  } catch (error) {
    // 请求层统一提示具体失败原因。
  } finally {
    row.saving = false
  }
}

// 保存全部数据
const saveAllData = async () => {
  try {
    saving.value = true
    
    const modifiedData = rawData.value.filter(item => item.modified)
    
    if (modifiedData.length === 0) {
      ElMessage.warning('没有需要保存的数据')
      return
    }
    
    for (const item of modifiedData) {
      await saveTobaccoInventory(item)
    }
    modifiedData.forEach(item => {
      item.modified = false
    })
    
    ElMessage.success(`成功保存 ${modifiedData.length} 条数据`)
    await loadInventoryData()
  } catch (error) {
    // 请求层统一提示具体失败原因。
  } finally {
    saving.value = false
  }
}

// 删除行
const deleteRow = async (row) => {
  try {
    const message = row.isNew
      ? '确定要移除这条尚未保存的数据吗？'
      : '删除后系统会重新计算后续库存，确定删除这条记录吗？'
    await ElMessageBox.confirm(message, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    if (row.isNew) {
      const index = rawData.value.findIndex(item => item === row)
      if (index >= 0) {
        rawData.value.splice(index, 1)
      }
    } else {
      await deleteTobaccoInventory(row.id)
      await loadInventoryData()
    }
    ElMessage.success('删除成功')
  } catch {
    // 用户取消删除
  }
}

const handleExport = async () => {
  try {
    loading.value = true

    let exportData = [...rawData.value]

    // 应用筛选
    if (filters.dateRange?.length === 2) {
      const [start, end] = filters.dateRange
      exportData = exportData.filter(i => i.date >= start && i.date <= end)
    }
    if (filters.shift) {
      exportData = exportData.filter(i => i.shift === filters.shift)
    }
    if (filters.classId) {
      exportData = exportData.filter(i => i.classId === filters.classId)
    }

    if (exportData.length === 0) {
      ElMessage.warning('无数据可导出')
      return
    }

    // 按日期分组
    const grouped = {}
    exportData.forEach(item => {
      if (!grouped[item.date]) grouped[item.date] = []
      grouped[item.date].push(item)
    })
    const sortedDates = Object.keys(grouped).sort()

    // 创建工作簿
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('膨化烟丝管理')

    // 设置列宽
    worksheet.columns = Array(13).fill({ width: 12 })

    // === 第1行：主标题 ===
    const titleRow = worksheet.addRow(['膨化烟丝管理'])
    titleRow.eachCell(cell => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
      cell.font = { bold: true, size: 14 }
    })
    worksheet.mergeCells(1, 1, 1, 11) // A1:M1 合并

    // === 第2行：一级表头 ===
    const header1 = worksheet.addRow([
      '日期',
      '来料箱数', '',
      '班级',
      '加料箱数', '',
      '余料',
      '拉西库箱皮', '',
      '结余箱皮数', '',
    ])
    header1.eachCell(cell => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
      cell.font = { bold: true }
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      }
    })
    // 合并一级表头的跨列
    worksheet.mergeCells(2, 2, 2, 3)   // 来料箱数
    worksheet.mergeCells(2, 5, 2, 6)   // 加料箱数
    worksheet.mergeCells(2, 7, 2, 7)   // 结余料箱数
    worksheet.mergeCells(2, 8, 2, 9) // 拉西库箱皮

    worksheet.mergeCells(2, 10, 2,11) 

    // === 第3行：二级表头 ===
    const header2 = worksheet.addRow([
      '',
      '大（箱）', '小（箱）',
      '白/中/晚',
      '大', '小',
      '剩余未加',
      '大（套）', '小（套）',
      '大（套）','小（套）'
    ])
    header2.eachCell(cell => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
      cell.font = { bold: true }
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      }
    })

    // 当前行号（从第4行开始）
    let currentRowNum = 4

    // 遍历每个日期
    for (const date of sortedDates) {
      const items = grouped[date]
      
      // === 获取“剩余未加”值：优先晚班 → 中班 → 白班 ===
      let leftoverToShow = ''
      // 假设 shift 值为 '白班'、'中班'、'晚班'
      const shiftOrder = ['晚班', '中班', '白班']
      for (const shiftName of shiftOrder) {
        const item = items.find(i => i.shift === shiftName && (i.leftoverNotAdded != null && i.leftoverNotAdded !== ''))
        if (item) {
          leftoverToShow = String(item.leftoverNotAdded)
          break
        }
      }

      // 写入日期行
      const dateRow = worksheet.addRow([
        formatDisplayDate(date),
        '', '', // 来料
        '', // 班级
        '', '', // 加料
        '', //余料
        '','', // 拉西库箱皮
        '', '', // 结余箱皮数	     
      ])

      // 设置日期行样式
      dateRow.eachCell({ includeEmpty: true }, cell => {
        cell.alignment = { horizontal: 'center', vertical: 'middle' }
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      })

      const dateStartRow = currentRowNum
      currentRowNum++

      // 写入每个班次
      items.forEach(item => {
        const shiftRow = worksheet.addRow([
          '', // 日期（空）
          item.incomingLarge ?? '',
          item.incomingSmall ?? '',
          `${item.className || '-'} ${item.shift || ''}`.trim(),
          item.dosingLarge ?? '',
          item.dosingSmall ?? '',
          item.leftoverLarge + item.leftoverSmall,
          item.shellLargePulled ?? '',
          item.shellSmallPulled ?? '',
          item.shellBalanceLarge,
          item.shellBalanceSmall
        ])

        shiftRow.eachCell({ includeEmpty: true }, cell => {
          cell.alignment = { horizontal: 'center', vertical: 'middle' }
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        })
        currentRowNum++
      })

      // 合并“日期”列（A列）
      worksheet.mergeCells(dateStartRow, 1, currentRowNum - 1, 1)
    }

    // 导出文件
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    saveAs(blob, `膨化烟丝管理_${new Date().getTime()}.xlsx`)
    ElMessage.success('导出成功')

  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    loading.value = false
  }
}

// 准备导出数据
const prepareExportData = (data) => {
  return data.map(item => {
    // 计算总量（如果需要）
    // const totalIncoming = (item.incomingLarge || 0) + (item.incomingSmall || 0)
    // const totalDosing = (item.dosingLarge || 0) + (item.dosingSmall || 0)
    // const totalLeftover = (item.leftoverLarge || 0) + (item.leftoverSmall || 0)
    // const totalPulled = (item.shellLargePulled || 0) + (item.shellSmallPulled || 0)
    // const totalBalance = (item.shellBalanceLarge || 0) + (item.shellBalanceSmall || 0)
    
    return {
      '日期': formatDisplayDate(item.date),
      '班次': item.shift,
      '来料大箱(箱)': item.incomingLarge || 0,
      '来料小箱(箱)': item.incomingSmall || 0,
     
      '加料大箱(箱)': item.dosingLarge || 0,
      '加料小箱(箱)': item.dosingSmall || 0,
     
      '剩余未加大箱(箱)': item.leftoverLarge || 0,
      '剩余未加小箱(箱)': item.leftoverSmall || 0,
      
      '拉西库大箱(箱)': item.shellLargePulled || 0,
      '拉西库小箱(箱)': item.shellSmallPulled || 0,
     
      '结余箱皮大箱(箱)': item.shellBalanceLarge || 0,
      '结余箱皮小箱(箱)': item.shellBalanceSmall || 0,
    
      '创建人': item.createdBy || '',
      // '创建时间': item.createTime || '',
      // '备注': item.remark || ''
    }
  })
}


const loadInventoryData = async () => {
  const res = await getRecentTwentyDaysData()
  rawData.value = (res.data.list || []).map(item => ({
    ...item,
    isNew: false
  }))
  monthlyStats.incomingCount = res.data.total?.totalIncoming || 0
  monthlyStats.dosingCount = res.data.total?.totalDosing || 0
  monthlyStats.pulledCount = res.data.total?.totalShellPulled || 0
}

// 生命周期
onMounted(async () => {
  try {
    const orgs = await getOrgOptions('team')
    classOptions.value = orgs.data || []
    await loadInventoryData()
  } catch (error) {
    // 请求层统一提示具体失败原因。
  }
})
</script>

<style scoped>
/* 样式保持不变，与之前相同 */
.tobacco-inventory {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
}

.title {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 16px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.filter-header h3 {
  margin: 0;
  color: #606266;
  font-size: 16px;
}

.advanced-filters {
  display: flex;
  gap: 16px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e4e7ed;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.date-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.calculated-value {
  font-weight: 600;
  color: #67C23A;
}

.calculated-value.warning-value {
  color: #F56C6C;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.empty-state {
  padding: 40px 0;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .table-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .advanced-filters {
    flex-direction: column;
  }
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align: center;
}

:deep(.el-table .cell) {
  padding: 4px 8px;
}
</style>
