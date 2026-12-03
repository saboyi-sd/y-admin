<template>
  <div class="attendance-page">
    <el-card class="toolbar-card" shadow="never">
      <div class="toolbar">
        <div class="filters">
          <el-select
            v-model="selectedTeamId"
            placeholder="选择班组"
            style="width: 180px"
            :disabled="teams.length <= 1"
            @change="loadMatrix"
          >
            <el-option
              v-for="team in teams"
              :key="team.teamId"
              :label="team.teamName"
              :value="team.teamId"
            />
          </el-select>
          <el-date-picker
            v-model="selectedMonth"
            type="month"
            value-format="YYYY-MM"
            placeholder="选择月份"
            style="width: 160px"
            @change="loadMatrix"
          />
          <el-input
            v-model="keyword"
            clearable
            placeholder="搜索姓名"
            :prefix-icon="Search"
            style="width: 180px"
          />
        </div>
        <div class="summary">
          <span>已录 {{ statistics.recorded }} 人天</span>
          <span>白班 {{ statistics.dayDays }} 天</span>
          <span>中班 {{ statistics.middleDays }} 天</span>
          <el-button
            type="success"
            :icon="Download"
            :loading="exporting"
            @click="handleExport"
          >
            导出 Excel
          </el-button>
        </div>
      </div>
      <el-alert
        v-if="currentTeam && currentTeam.canEdit === false"
        title="当前账号可查看该班组考勤，但只能由班长或管理员维护"
        type="info"
        :closable="false"
        show-icon
      />
    </el-card>

    <el-card shadow="never" class="matrix-card">
      <template #header>
        <div class="matrix-header">
          <div>
            <span class="matrix-title">{{ currentTeam?.teamName || '考勤修改表' }}</span>
            <span class="matrix-subtitle">{{ monthText }}</span>
          </div>
          <div class="legend">
            <span class="legend-item day">白</span>
            <span class="legend-item middle">中</span>
            <span class="legend-item half">半天</span>
            <span class="legend-item leave">假</span>
            <span class="legend-item rest">休</span>
          </div>
        </div>
      </template>

      <el-table
        :data="filteredRows"
        border
        stripe
        scrollbar-always-on
        height="calc(100vh - 300px)"
        v-loading="loading"
        empty-text="暂无班组成员"
        class="matrix-table"
      >
        <el-table-column prop="employeeId" label="工号" width="100" fixed />
        <el-table-column prop="userName" label="姓名" width="110" fixed />
        <el-table-column
          v-for="date in dates"
          :key="date.value"
          :label="date.label"
          width="64"
          align="center"
          class-name="date-column"
        >
          <template #default="{ row }">
            <button
              class="day-cell"
              :class="[cellClass(row, date.value), { readonly: !canEdit }]"
              :disabled="!canEdit"
              @click="openEditor(row, date.value)"
            >
              {{ cellText(row, date.value) }}
            </button>
          </template>
        </el-table-column>
        <el-table-column label="白班合计" width="92">
          <template #default="{ row }">{{ userDays(row.userId, 'DAY') }}</template>
        </el-table-column>
        <el-table-column label="中班合计" width="92">
          <template #default="{ row }">{{ userDays(row.userId, 'MID') }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="editorVisible"
      :title="`${editor.userName} ${editor.attendanceDate}`"
      width="480px"
      destroy-on-close
    >
      <el-form :model="editor" label-width="92px">
        <el-form-item label="班次">
          <el-radio-group v-model="editor.shiftType">
            <el-radio label="DAY">白班</el-radio>
            <el-radio label="MID">中班</el-radio>
            <el-radio label="NIGHT">夜班</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="考勤状态">
          <el-select v-model="editor.workStatus" style="width: 100%">
            <el-option label="正常" value="WORK" />
            <el-option label="值班" value="DUTY" />
            <el-option label="请假" value="LEAVE" />
            <el-option label="休息" value="REST" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="canUseAttendanceUnit" label="出勤时长">
          <el-radio-group v-model="editor.attendanceUnit">
            <el-radio label="FULL_DAY">全天</el-radio>
            <el-radio label="HALF_DAY">半天</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="editor.remark"
            type="textarea"
            :rows="3"
            maxlength="255"
            show-word-limit
            placeholder="可选"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editorVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveEditor">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Download, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  getAttendanceDays,
  getAttendanceMembers,
  getAttendanceTeams,
  exportAttendanceMonth,
  saveAttendanceDays
} from '@/api/attendance/attendanceDay'

const SHIFT_LABELS = {
  DAY: '白班',
  MID: '中班',
  NIGHT: '夜班'
}

const STATUS_LABELS = {
  WORK: '正常',
  DUTY: '值班',
  LEAVE: '请假',
  ABSENT: '缺勤',
  REST: '休息'
}

const teams = ref([])
const selectedTeamId = ref(null)
const selectedMonth = ref(currentMonth())
const members = ref([])
const records = ref([])
const keyword = ref('')
const loading = ref(false)
const saving = ref(false)
const exporting = ref(false)
const editorVisible = ref(false)

const editor = reactive({
  userId: null,
  userName: '',
  attendanceDate: '',
  shiftType: 'DAY',
  workStatus: 'WORK',
  attendanceUnit: 'FULL_DAY',
  remark: ''
})

const currentTeam = computed(() =>
  teams.value.find(team => team.teamId === selectedTeamId.value)
)
const canEdit = computed(() => currentTeam.value?.canEdit === true)
const canUseAttendanceUnit = computed(() =>
  ['WORK', 'DUTY'].includes(editor.workStatus)
)

const dates = computed(() => {
  const [year, month] = selectedMonth.value.split('-').map(Number)
  const count = new Date(year, month, 0).getDate()
  return Array.from({ length: count }, (_, index) => {
    const day = index + 1
    const value = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][
      new Date(year, month - 1, day).getDay()
    ]
    return {
      value,
      label: `${String(day).padStart(2, '0')}\n${week}`
    }
  })
})

const monthText = computed(() => {
  const [year, month] = selectedMonth.value.split('-')
  return `${year}年${month}月`
})

const rows = computed(() => {
  const map = new Map()
  members.value.forEach(member => map.set(member.userId, { ...member }))
  records.value.forEach(record => {
    if (!map.has(record.userId)) {
      map.set(record.userId, {
        userId: record.userId,
        userName: record.userName,
        employeeId: '',
        position: ''
      })
    }
  })
  return Array.from(map.values())
})

const filteredRows = computed(() => {
  const value = keyword.value.trim()
  if (!value) return rows.value
  return rows.value.filter(row =>
    (row.userName || '').includes(value) ||
    (row.employeeId || '').includes(value)
  )
})

const recordMap = computed(() => {
  const map = new Map()
  records.value.forEach(record => {
    map.set(`${record.userId}_${record.attendanceDate}`, record)
  })
  return map
})

const statistics = computed(() => {
  let recorded = 0
  let dayDays = 0
  let middleDays = 0
  records.value.forEach(record => {
    recorded++
    if (!['WORK', 'DUTY'].includes(record.workStatus)) return
    const days = Number(record.attendanceDays || 0)
    if (['MID', 'NIGHT'].includes(record.shiftType)) {
      middleDays += days
    } else {
      dayDays += days
    }
  })
  return {
    recorded,
    dayDays: formatNumber(dayDays),
    middleDays: formatNumber(middleDays)
  }
})

onMounted(loadTeams)

async function loadTeams() {
  loading.value = true
  try {
    const res = await getAttendanceTeams()
    teams.value = res.data || []
    const editable = teams.value.find(team => team.canEdit)
    selectedTeamId.value = editable?.teamId || teams.value[0]?.teamId || null
    await loadMatrix()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    loading.value = false
  }
}

async function loadMatrix() {
  if (!selectedTeamId.value) {
    members.value = []
    records.value = []
    return
  }
  loading.value = true
  try {
    const [memberRes, dayRes] = await Promise.all([
      getAttendanceMembers(selectedTeamId.value),
      getAttendanceDays({
        teamId: selectedTeamId.value,
        startDate: dates.value[0]?.value,
        endDate: dates.value[dates.value.length - 1]?.value
      })
    ])
    members.value = memberRes.data || []
    records.value = dayRes.data || []
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    loading.value = false
  }
}

async function handleExport() {
  if (!selectedTeamId.value) {
    ElMessage.warning('请选择班组')
    return
  }
  exporting.value = true
  try {
    const res = await exportAttendanceMonth({
      teamId: selectedTeamId.value,
      yearMonth: selectedMonth.value
    })
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `考勤报表_${currentTeam.value?.teamName || selectedTeamId.value}_${selectedMonth.value}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    exporting.value = false
  }
}

function openEditor(row, date) {
  if (!canEdit.value) return
  const record = recordMap.value.get(`${row.userId}_${date}`)
  editor.userId = row.userId
  editor.userName = row.userName
  editor.attendanceDate = date
  editor.shiftType = record?.shiftType || 'DAY'
  editor.workStatus = record?.workStatus || 'WORK'
  editor.attendanceUnit = Number(record?.attendanceDays || 1) === 0.5 ? 'HALF_DAY' : 'FULL_DAY'
  editor.remark = record?.remark || ''
  editorVisible.value = true
}

async function saveEditor() {
  if (saving.value) return
  saving.value = true
  try {
    await saveAttendanceDays({
      teamId: selectedTeamId.value,
      records: [{
        userId: editor.userId,
        attendanceDate: editor.attendanceDate,
        shiftType: editor.shiftType,
        workStatus: editor.workStatus,
        attendanceUnit: canUseAttendanceUnit.value ? editor.attendanceUnit : 'NONE',
        remark: editor.remark
      }]
    })
    ElMessage.success('考勤已保存')
    editorVisible.value = false
    await loadMatrix()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    saving.value = false
  }
}

function cellText(row, date) {
  const record = recordMap.value.get(`${row.userId}_${date}`)
  if (!record) return ''
  if (record.workStatus === 'LEAVE') return '假'
  if (record.workStatus === 'ABSENT') return '缺'
  if (record.workStatus === 'REST') return '休'
  if (record.workStatus === 'DUTY') return '值'
  const half = Number(record.attendanceDays || 0) === 0.5
  if (['MID', 'NIGHT'].includes(record.shiftType)) {
    return half ? '中半' : '中'
  }
  return half ? '白半' : '白'
}

function cellClass(row, date) {
  const text = cellText(row, date)
  return {
    day: ['白', '白半'].includes(text),
    middle: ['中', '中半'].includes(text),
    half: text.endsWith('半'),
    leave: text === '假',
    absent: text === '缺',
    rest: text === '休',
    duty: text === '值'
  }
}

function userDays(userId, category) {
  let total = 0
  records.value.forEach(record => {
    if (record.userId !== userId || !['WORK', 'DUTY'].includes(record.workStatus)) return
    const categoryMatched = category === 'MID'
      ? ['MID', 'NIGHT'].includes(record.shiftType)
      : record.shiftType === 'DAY'
    if (categoryMatched) total += Number(record.attendanceDays || 0)
  })
  return formatNumber(total)
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : Number(value).toFixed(1)
}

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}
</script>

<style scoped>
.attendance-page {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}

.toolbar-card {
  margin-bottom: 12px;
}

.toolbar,
.matrix-header,
.filters,
.summary,
.legend {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar,
.matrix-header {
  justify-content: space-between;
}

.summary {
  color: #606266;
  font-size: 13px;
}

.matrix-card {
  margin-bottom: 20px;
}

.matrix-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.matrix-subtitle {
  margin-left: 10px;
  color: #909399;
  font-size: 13px;
}

.legend {
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.legend-item {
  min-width: 38px;
  padding: 3px 8px;
  border-radius: 4px;
  text-align: center;
  font-size: 12px;
}

.legend-item.day,
.day-cell.day {
  background: #e8f7ec;
  color: #2f7d46;
}

.legend-item.middle,
.day-cell.middle {
  background: #fff5d9;
  color: #8a6412;
}

.legend-item.half {
  background: #edf2ff;
  color: #4d67a6;
}

.legend-item.leave,
.day-cell.leave {
  background: #fdecec;
  color: #b33b3b;
}

.legend-item.absent,
.day-cell.absent {
  background: #f8d7da;
  color: #8f1d26;
}

.legend-item.rest,
.day-cell.rest {
  background: repeating-linear-gradient(
    135deg,
    #edf1f5 0,
    #edf1f5 6px,
    #dfe5eb 6px,
    #dfe5eb 12px
  );
  color: #52606d;
}

.day-cell {
  width: 44px;
  height: 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.day-cell.duty {
  background: #e8f3ff;
  color: #315f9e;
}

.day-cell.half {
  box-shadow: inset 0 0 0 1px rgba(64, 158, 255, 0.35);
}

.day-cell.readonly {
  cursor: not-allowed;
}

.day-cell:hover:not(:disabled) {
  filter: brightness(0.96);
  transform: translateY(-1px);
}

.matrix-table :deep(.date-column) {
  padding-left: 2px;
  padding-right: 2px;
}

.matrix-table :deep(.cell) {
  padding: 4px 2px;
}

.matrix-table :deep(.el-scrollbar__bar.is-horizontal) {
  height: 10px;
  opacity: 1;
}

.matrix-table :deep(.el-scrollbar__bar.is-horizontal .el-scrollbar__thumb) {
  background: #909399;
  opacity: 0.8;
}

.matrix-table :deep(.el-table__body-wrapper) {
  overflow-x: scroll;
}

@media (max-width: 1100px) {
  .toolbar,
  .matrix-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary,
  .legend {
    justify-content: flex-start;
  }
}
</style>
