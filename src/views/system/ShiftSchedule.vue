<template>
  <div class="shift-schedule">
    <el-card shadow="hover" class="schedule-card">
      <template #header>
        <div class="card-header">
          <h2 class="title">智能排班管理系统</h2>
          <span class="subtitle">{{ currentMonthDisplay }} 排班表</span>
        </div>
      </template>

      <div class="header-actions">
        <div class="left-controls">
          <el-button-group>
            <el-button @click="prevMonth" :icon="ArrowLeft" size="small">上月</el-button>
            <el-date-picker
              v-model="currentMonth"
              type="month"
              placeholder="选择月份"
              format="YYYY 年 MM 月"
              value-format="YYYY-MM"
              size="small"
            />
            <el-button @click="nextMonth" size="small">下月<el-icon><ArrowRight /></el-icon></el-button>
          </el-button-group>
          
          <!-- 月度自动生成按钮 -->
          <el-button 
            type="primary" 
            @click="generateMonthly" 
            :loading="genLoading"
            size="small"
            v-if="isFirstDayOfMonth"
          >
            <el-icon><Magic /></el-icon>
            月度自动生成
          </el-button>
        </div>
        
        <div class="right-controls">
          <el-button
            type="success"
            @click="saveAll"
            size="small"
            :loading="loading"
            :disabled="tableData.length === 0"
          >
            <el-icon><DocumentChecked /></el-icon>
            保存全部
          </el-button>
        </div>
      </div>

      <!-- 统计面板 -->
      <div class="stats-panel">
        <el-row :gutter="16">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-value">{{ totalDays }}</div>
              <div class="stat-label">总天数</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-value">{{ manualAdjustCount }}</div>
              <div class="stat-label">手动调整</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-value">{{ holidayCount }}</div>
              <div class="stat-label">节假日</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-value">{{ weekdaysCount }}</div>
              <div class="stat-label">工作日</div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 周次导航 -->
      <div class="week-navigation">
        <el-radio-group v-model="currentWeek" size="small" @change="onWeekChange">
          <el-radio-button v-for="week in weekList" :key="week" :label="week">
            第{{ week }}周
          </el-radio-button>
        </el-radio-group>
        
        <el-button 
          type="warning" 
          @click="showWeekConfig = true" 
          size="small"
          :disabled="!currentWeek"
        >
          <el-icon><Edit /></el-icon>
          调整本周班次
        </el-button>
      </div>

      <!-- 周次信息提示 -->
      <div class="week-info" v-if="currentWeekData.length > 0">
        <el-alert
          :title="`第${currentWeek}周：${getWeekDateRange(currentWeekData[0].date)}`"
          type="info"
          :closable="false"
          show-icon
        />
      </div>

      <!-- 排班表格 -->
      <el-table 
        :data="currentWeekData" 
        style="width: 100%; margin-top: 20px" 
        size="small"
        stripe
        v-loading="loading"
        :empty-text="emptyText"
      >
        <el-table-column prop="date" label="日期" width="120" fixed>
          <template #default="{ row }">
            <div class="date-cell">
              <div class="date-main">{{ formatDate(row.date) }}</div>
              <div class="date-tags">
                <el-tag v-if="isHoliday(row.date)" size="small" type="danger">节假日</el-tag>
                <el-tag v-if="isWeekend(row.date)" size="small" type="info">周末</el-tag>
                <el-tag v-if="isMonday(row.date)" size="small" type="success">周一</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="星期" width="80">
          <template #default="{ row }">
            <span :class="{'weekend': isWeekend(row.date), 'monday': isMonday(row.date)}">
              {{ getWeekday(row.date) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="甲班" width="180">
          <template #default="{ row }">
            <div class="shift-selector">
              <el-select
                v-model="row.jiaShift"
                size="small"
                @change="(val) => onManualChange(row.date, 'JIA', val)"
                :disabled="isSaving(`${row.date}-JIA`)"
                :class="{'manual-adjusted': row.jiaManual}"
              >
                <el-option value="DAY" label="白班" />
                <el-option value="MID" label="中班" />
              </el-select>
              <el-icon v-if="row.jiaManual" color="#e6a23c" class="edit-icon">
                <EditPen />
              </el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="乙班" width="180">
          <template #default="{ row }">
            <div class="shift-selector">
              <el-select
                v-model="row.yiShift"
                size="small"
                @change="(val) => onManualChange(row.date, 'YI', val)"
                :disabled="isSaving(`${row.date}-YI`)"
                :class="{'manual-adjusted': row.yiManual}"
              >
                <el-option value="DAY" label="白班" />
                <el-option value="MID" label="中班" />
              </el-select>
              <el-icon v-if="row.yiManual" color="#e6a23c" class="edit-icon">
                <EditPen />
              </el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="周次" width="80">
          <template #default="{ row }">
            第{{ row.weekOfMonth }}周
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button 
              link 
              type="primary" 
              size="small"
              @click="resetRow(row)"
              :disabled="!row.jiaManual && !row.yiManual"
            >
              重置
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 图例说明 -->
      <div class="legend-panel">
        <div class="legend-title">图例说明</div>
        <div class="legend-items">
          <div class="legend-item">
            <div class="color-box holiday"></div>
            <span>节假日</span>
          </div>
          <div class="legend-item">
            <div class="color-box weekend"></div>
            <span>周末</span>
          </div>
          <div class="legend-item">
            <div class="color-box monday"></div>
            <span>周一</span>
          </div>
          <div class="legend-item">
            <div class="color-box manual"></div>
            <span>手动调整</span>
          </div>
          <div class="legend-item">
            <el-icon color="#e6a23c"><EditPen /></el-icon>
            <span>手动调整标记</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 周次班次配置对话框 -->
    <el-dialog
      v-model="showWeekConfig"
      title="调整本周班次"
      width="500px"
    >
      <div class="week-config">
        <p class="config-tip">调整第{{ currentWeek }}周的班次模式：</p>
        
        <div class="shift-options">
          <div class="shift-option">
            <label>甲班班次：</label>
            <el-radio-group v-model="weekConfig.jiaShift" size="small">
              <el-radio label="DAY">白班</el-radio>
              <el-radio label="MID">中班</el-radio>
            </el-radio-group>
          </div>
          
          <div class="shift-option">
            <label>乙班班次：</label>
            <el-radio-group v-model="weekConfig.yiShift" size="small">
              <el-radio label="DAY">白班</el-radio>
              <el-radio label="MID">中班</el-radio>
            </el-radio-group>
          </div>
        </div>

        <el-alert
          title="调整后，系统将自动重新生成从本周开始到月末的排班"
          type="info"
          :closable="false"
          style="margin-top: 16px;"
        />
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showWeekConfig = false">取消</el-button>
          <el-button type="primary" @click="applyWeekConfig" :loading="genLoading">
            应用并重新生成剩余排班
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  EditPen, 
  ArrowLeft, 
  ArrowRight, 
  DocumentChecked,
  Edit
} from '@element-plus/icons-vue'
import {
  updateRemainingSchedule,
  getScheduleByMonth,
  generateMonthlySchedule,
  manualAdjust,
  saveScheduleBatch
} from '@/api/user/shift.js'

// 当前月份
const now = new Date()
const currentMonth = ref<string>(
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
)

// 表格数据
interface TableRow {
  date: string
  jiaShift: 'DAY' | 'MID'
  yiShift: 'DAY' | 'MID'
  jiaManual: boolean
  yiManual: boolean
  weekOfMonth: number
}
const tableData = ref<TableRow[]>([])

// 状态
const genLoading = ref(false)
const loading = ref(false)
const savingKeys = ref<Set<string>>(new Set())
const showWeekConfig = ref(false)
const currentWeek = ref<number>(1)

// 周次配置
const weekConfig = ref({
  jiaShift: 'DAY',
  yiShift: 'MID'
})

// 计算属性
const currentMonthDisplay = computed(() => {
  const [year, month] = currentMonth.value.split('-')
  return `${year}年${month}月`
})

const isFirstDayOfMonth = computed(() => {
  const today = new Date()
  const current = new Date(currentMonth.value + '-01')
  return today.getDate() === 1 && 
         today.getMonth() === current.getMonth() && 
         today.getFullYear() === current.getFullYear()
})

const weekList = computed(() => {
  const weeks = new Set(tableData.value.map(row => row.weekOfMonth))
  return Array.from(weeks).sort()
})

const currentWeekData = computed(() => {
  return tableData.value.filter(row => row.weekOfMonth === currentWeek.value)
})

const totalDays = computed(() => tableData.value.length)
const manualAdjustCount = computed(() => 
  tableData.value.filter(row => row.jiaManual || row.yiManual).length
)
const holidayCount = computed(() => 
  tableData.value.filter(row => isHoliday(row.date)).length
)
const weekdaysCount = computed(() => 
  tableData.value.filter(row => !isWeekend(row.date) && !isHoliday(row.date)).length
)
const emptyText = computed(() => 
  `暂无${currentMonthDisplay.value}的排班数据，请点击"生成自动排班"创建`
)

// 节假日数据
const holidaySet = new Set([
  '2025-01-01', '2025-01-02', '2025-01-03', // 元旦
  '2025-01-25', '2025-01-26', '2025-01-27', // 春节
  '2025-02-01', // 自定义节假日
])

// 工具方法
const formatDate = (dateStr: string) => {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

const isHoliday = (dateStr: string) => holidaySet.has(dateStr)

const isWeekend = (dateStr: string) => {
  const d = new Date(dateStr)
  const day = d.getDay()
  return day === 0 || day === 6
}

const isMonday = (dateStr: string) => {
  const d = new Date(dateStr)
  return d.getDay() === 1
}

const getWeekday = (dateStr: string) => {
  const d = new Date(dateStr)
  return '周' + ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
}

const isSaving = (key: string) => savingKeys.value.has(key)

// 获取周次日期范围
const getWeekDateRange = (dateStr: string) => {
  const date = new Date(dateStr)
  const weekOfMonth = getWeekOfMonth(dateStr)
  const weekDates = tableData.value.filter(row => row.weekOfMonth === weekOfMonth)
  
  if (weekDates.length === 0) return ''
  
  const startDate = weekDates[0].date
  const endDate = weekDates[weekDates.length - 1].date
  
  return `${formatDate(startDate)} - ${formatDate(endDate)}`
}

// 获取当月所有日期
const getDaysInMonth = (year: number, month: number): string[] => {
  const days = new Date(year, month, 0).getDate()
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  })
}

// 修复：按照自然周（周一至周日）计算周数
const getWeekOfMonth = (dateStr: string): number => {
  const date = new Date(dateStr)
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
  const firstDayOfWeek = firstDayOfMonth.getDay() // 0=周日, 1=周一, ..., 6=周六
  
  // 计算当月第一天所在的周一的日期
  let firstMonday = new Date(firstDayOfMonth)
  if (firstDayOfWeek === 0) {
    // 如果1号是周日，那么下周一是8号
    firstMonday.setDate(8)
  } else if (firstDayOfWeek > 1) {
    // 如果1号不是周一，找到当月第一个周一
    firstMonday.setDate(1 + (8 - firstDayOfWeek) % 7)
  }
  
  const currentDate = new Date(dateStr)
  const timeDiff = currentDate.getTime() - firstMonday.getTime()
  const dayDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24))
  
  if (dayDiff < 0) {
    // 如果日期在第一个周一之前，属于第1周
    return 1
  }
  
  return Math.floor(dayDiff / 7) + 1
}

// 加载排班数据
const loadSchedule = async () => {
  loading.value = true
  try {
    // 模拟API调用延迟
    await new Promise(r => setTimeout(r, 500))
    
    const res = await getScheduleByMonth(currentMonth.value)
    tableData.value = res.data || []
    //console.log(tableData.value)
    
    // 设置当前周为第一周
    if (tableData.value.length > 0) {
      currentWeek.value = tableData.value[0].weekOfMonth
    }
  } catch (error) {
    ElMessage.error('加载排班数据失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 月度自动生成
const generateMonthly = async () => {
  genLoading.value = true
  try {
    await generateMonthlySchedule(currentMonth.value)
    ElMessage.success('月度排班已自动生成')
    await loadSchedule()
  } catch (err) {
    ElMessage.error('生成失败')
  } finally {
    genLoading.value = false
  }
}

// 应用周次配置
const applyWeekConfig = async () => {
  genLoading.value = true
  try {
    // 构建请求数据
    const requestData = {
      month: currentMonth.value,
      startWeek: currentWeek.value,
      jiaShift: weekConfig.value.jiaShift,
      yiShift: weekConfig.value.yiShift,
      applyToRemaining: true
    }

    // 调用后端接口
    await updateRemainingSchedule(requestData)
    showWeekConfig.value = false
    ElMessage.success('本周班次调整成功')
    await loadSchedule()
  } catch (err) {
    ElMessage.error('调整失败')
  } finally {
    genLoading.value = false
  }
}

// 周次切换
const onWeekChange = (week: number) => {
  currentWeek.value = week
}

// 月份导航
const prevMonth = () => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  const prevDate = new Date(year, month - 2, 1)
  currentMonth.value = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`
}

const nextMonth = () => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  const nextDate = new Date(year, month, 1)
  currentMonth.value = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`
}

// 手动调整单天排班
const onManualChange = async (date: string, team: 'JIA' | 'YI', shiftType: 'DAY' | 'MID') => {
  const key = `${date}-${team}`
  savingKeys.value.add(key)
  try {
    const requestData = {
      scheduleDate: date,
      team: team,
      shiftType: shiftType,
      manual: true // 标记为手动调整
    }
    await manualAdjust(requestData)
    
    // 更新本地数据
    const row = tableData.value.find(r => r.date === date)
    if (row) {
      if (team === 'JIA') {
        row.jiaShift = shiftType
        row.jiaManual = true
      } else {
        row.yiShift = shiftType
        row.yiManual = true
      }
    }
    
    ElMessage.success('班次调整成功')
  } catch (err) {
    ElMessage.error('调整失败')
  } finally {
    savingKeys.value.delete(key)
  }
}

// 重置单行数据
const resetRow = async (row: TableRow) => {
  ElMessageBox.confirm(
    '确定要重置这一天的排班数据吗？',
    '确认重置',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    // 重置为自动排班
    const weekOfMonth = getWeekOfMonth(row.date)
    const isOddWeek = weekOfMonth % 2 === 1
    
    const jiaShift = isOddWeek ? 'DAY' : 'MID'
    const yiShift = isOddWeek ? 'MID' : 'DAY'

    try {
      await Promise.all([
        manualAdjust({
          scheduleDate: row.date,
          team: 'JIA',
          shiftType: jiaShift,
          manual: false
        }),
        manualAdjust({
          scheduleDate: row.date,
          team: 'YI',
          shiftType: yiShift,
          manual: false
        })
      ])

      row.jiaShift = jiaShift
      row.yiShift = yiShift
      row.jiaManual = false
      row.yiManual = false
      ElMessage.success('重置成功')
    } catch (error) {
      ElMessage.error('重置失败')
    }
  }).catch(() => {
    // 用户取消操作
  })
}

// 保存全部
const saveAll = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要保存所有排班调整吗？',
      '确认保存',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    if (tableData.value.length === 0) {
      ElMessage.warning('暂无可保存的排班数据')
      return
    }

    loading.value = true
    const payload = tableData.value.map(row => ({
      date: row.date,
      jiaShift: row.jiaShift,
      yiShift: row.yiShift,
      jiaManual: row.jiaManual,
      yiManual: row.yiManual
    }))
    await saveScheduleBatch(payload)
    ElMessage.success('排班数据保存成功')
    await loadSchedule()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('保存失败')
    }
  } finally {
    loading.value = false
  }
}

// 监听月份变化
watch(currentMonth, () => {
  loadSchedule()
})

// 初始化
onMounted(() => {
  loadSchedule()
  
  // 每月1号自动生成排班
  // const today = new Date()
  // if (today.getDate() === 1) {
  //   generateMonthly()
  // }
})
</script>

<style scoped>
.shift-schedule {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.schedule-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  margin: 0;
  color: #303133;
  font-size: 18px;
}

.subtitle {
  color: #909399;
  font-size: 14px;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.left-controls, .right-controls {
  display: flex;
  gap: 10px;
}

.stats-panel {
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 6px;
  padding: 15px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e4e7ed;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.week-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.week-info {
  margin-bottom: 16px;
}

.date-cell {
  display: flex;
  flex-direction: column;
}

.date-main {
  font-weight: bold;
  margin-bottom: 4px;
}

.date-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.shift-selector {
  display: flex;
  align-items: center;
}

.edit-icon {
  margin-left: 6px;
}

.manual-adjusted :deep(.el-input__inner) {
  background-color: #fdf6ec;
  border-color: #e6a23c;
}

.weekend {
  color: #f56c6c;
  font-weight: bold;
}

.monday {
  color: #67c23a;
  font-weight: bold;
}

.week-config {
  padding: 8px 0;
}

.config-tip {
  margin-bottom: 16px;
  color: #606266;
}

.shift-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.shift-option {
  display: flex;
  align-items: center;
  gap: 16px;
}

.shift-option label {
  min-width: 80px;
  font-weight: 500;
}

.legend-panel {
  margin-top: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.legend-title {
  font-weight: bold;
  margin-bottom: 10px;
  color: #606266;
}

.legend-items {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.color-box {
  width: 16px;
  height: 16px;
  border-radius: 3px;
}

.color-box.holiday {
  background-color: #f56c6c;
}

.color-box.weekend {
  background-color: #909399;
}

.color-box.monday {
  background-color: #67c23a;
}

.color-box.manual {
  background-color: #e6a23c;
}

:deep(.el-table .warning-row) {
  background-color: #fdf6ec;
}

:deep(.el-table .success-row) {
  background-color: #f0f9eb;
}

:deep(.el-table .holiday-row) {
  background-color: #fef0f0;
}
</style>
