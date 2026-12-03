<template>
  <div class="attendance-entry-page">
    <el-card shadow="never" class="top-card">
      <div class="top-bar">
        <div class="top-filters">
          <el-select
            v-model="teamId"
            placeholder="选择班组"
            style="width: 170px"
            :disabled="teams.length <= 1"
            @change="handleTeamChange"
          >
            <el-option
              v-for="team in teams"
              :key="team.teamId"
              :label="team.teamName"
              :value="team.teamId"
            />
          </el-select>
          <el-tag effect="plain">{{ currentTeam?.teamName || '未选择班组' }}</el-tag>
        </div>
        <div class="entry-actions">
          <el-button :icon="Tickets" @click="router.push('/system/attendance/events')">
            延点离岗明细
          </el-button>
          <el-button type="primary" :icon="EditPen" @click="router.push('/system/attendance/matrix')">
            打开考勤修改表
          </el-button>
        </div>
      </div>
      <el-alert
        v-if="currentTeam && !canEdit"
        title="当前账号只能查看该班组，考勤录入需要班长或管理员权限"
        type="info"
        show-icon
        :closable="false"
      />
    </el-card>

    <el-row :gutter="18" class="entry-grid">
      <el-col :xs="24" :md="7">
        <el-card shadow="never" class="entry-card employee-card">
          <template #header>
            <div class="section-title">
              <el-icon><User /></el-icon>
              <span>选择员工</span>
            </div>
          </template>
          <el-input
            v-model="employeeKeyword"
            clearable
            placeholder="搜索员工姓名"
            :prefix-icon="Search"
            class="employee-search"
          />
          <div class="select-all">
            <el-checkbox
              v-model="selectAllEmployees"
              :indeterminate="isIndeterminate"
              @change="handleSelectAll"
            >
              选择全部员工（{{ filteredEmployees.length }}人）
            </el-checkbox>
          </div>
          <el-scrollbar max-height="430px">
            <el-checkbox-group
              v-model="selectedEmployeeIds"
              class="employee-list"
              @change="updateSelectAllState"
            >
              <el-checkbox
                v-for="employee in filteredEmployees"
                :key="employee.userId"
                :label="employee.userId"
                class="employee-row"
              >
                <div class="employee-name">{{ employee.userName }}</div>
                <div class="employee-meta">
                  {{ employee.employeeId || '-' }} · {{ employee.position || '未设置岗位' }}
                </div>
              </el-checkbox>
            </el-checkbox-group>
          </el-scrollbar>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="9">
        <el-config-provider :locale="zhCn">
          <el-card shadow="never" class="entry-card calendar-card">
            <template #header>
              <div class="section-title">
                <el-icon><Calendar /></el-icon>
                <span>选择考勤日期</span>
              </div>
            </template>
            <el-calendar v-model="calendarValue">
              <template #date-cell="{ data }">
                <div
                  class="calendar-cell"
                  :class="{ selected: selectedDates.includes(data.day) }"
                  @click.stop="toggleDate(data.day)"
                >
                  <span>{{ Number(data.day.split('-')[2]) }}</span>
                </div>
              </template>
            </el-calendar>
            <div class="calendar-actions">
              <el-button size="small" @click="selectCurrentMonth">全选本月</el-button>
              <el-button size="small" @click="selectedDates = []">清空日期</el-button>
              <span class="selected-count">已选 {{ selectedDates.length }} 天</span>
            </div>
          </el-card>
        </el-config-provider>
      </el-col>

      <el-col :xs="24" :md="8">
        <el-card shadow="never" class="entry-card settings-card">
          <template #header>
            <div class="section-title">
              <el-icon><Clock /></el-icon>
              <span>选择班次类型</span>
            </div>
          </template>

          <div class="shift-list">
            <button
              v-for="shift in shiftOptions"
              :key="shift.value"
              type="button"
              class="shift-option"
              :class="{ selected: selectedShiftType === shift.value }"
              @click="selectedShiftType = shift.value"
            >
              <el-icon :size="28" :color="shift.color">
                <Sunny v-if="shift.value === 'DAY'" />
                <Moon v-else />
              </el-icon>
              <span class="shift-name">{{ shift.label }}</span>
              <span class="shift-time">{{ shift.time }}</span>
            </button>
          </div>

          <div class="status-block">
            <div class="block-label">考勤状态</div>
            <el-radio-group v-model="workStatus" class="status-group">
              <el-radio-button
                v-for="status in statusOptions"
                :key="status.value"
                :label="status.value"
              >
                {{ status.label }}
              </el-radio-button>
            </el-radio-group>
          </div>

          <div v-if="canChooseUnit" class="status-block">
            <div class="block-label">出勤时长</div>
            <el-radio-group v-model="attendanceUnit">
              <el-radio label="FULL_DAY">全天</el-radio>
              <el-radio label="HALF_DAY">半天</el-radio>
            </el-radio-group>
          </div>

          <div v-if="isEventStatus" class="status-block event-time-block">
            <div class="block-label">{{ workStatus === 'EXTEND' ? '延点时间' : '离岗时间' }}</div>
            <div class="event-time-range">
              <el-time-picker
                v-model="eventStartTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="开始时间"
                style="width: 150px"
              />
              <span>至</span>
              <el-time-picker
                v-model="eventEndTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="结束时间"
                style="width: 150px"
              />
            </div>
            <div class="duration-preview">{{ eventDurationText }}</div>
          </div>

          <div class="status-block">
            <div class="block-label">备注</div>
            <el-input
              v-model="remark"
              type="textarea"
              :rows="3"
              maxlength="255"
              show-word-limit
              placeholder="可选"
            />
          </div>

          <div class="selection-summary">
            <span>{{ selectedEmployeeIds.length }} 人</span>
            <span>×</span>
            <span>{{ selectedDates.length }} 天</span>
            <span>=</span>
            <strong>{{ selectedEmployeeIds.length * selectedDates.length }} 条</strong>
          </div>

          <div class="submit-row">
            <el-button :icon="Refresh" @click="resetForm">重置</el-button>
            <el-button
              type="primary"
              :icon="Check"
              :loading="submitting"
              :disabled="!canEdit"
              @click="submitAttendance"
            >
              应用考勤设置
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import {
  Calendar,
  Check,
  Clock,
  EditPen,
  Moon,
  Refresh,
  Search,
  Sunny,
  Tickets,
  User
} from '@element-plus/icons-vue'
import {
  createAttendanceEventsBatch,
  getAttendanceMembers,
  getAttendanceTeams,
  saveAttendanceDays
} from '@/api/attendance/attendanceDay'

const router = useRouter()
const teams = ref([])
const teamId = ref(null)
const employees = ref([])
const employeeKeyword = ref('')
const selectedEmployeeIds = ref([])
const calendarValue = ref(new Date())
const selectedDates = ref([])
const selectedShiftType = ref('DAY')
const workStatus = ref('WORK')
const attendanceUnit = ref('FULL_DAY')
const remark = ref('')
const eventStartTime = ref('')
const eventEndTime = ref('')
const submitting = ref(false)
const selectAllEmployees = ref(false)
const isIndeterminate = ref(false)

const shiftOptions = [
  { value: 'DAY', label: '白班', time: '07:50 - 16:20', color: '#e6a23c' },
  { value: 'MID', label: '中班', time: '16:20 - 00:50', color: '#409eff' },
  { value: 'NIGHT', label: '夜班', time: '00:50 - 08:00', color: '#606266' }
]
const statusOptions = [
  { value: 'WORK', label: '正常' },
  { value: 'DUTY', label: '值班' },
  { value: 'LEAVE', label: '请假' },
  { value: 'EXTEND', label: '延点' },
  { value: 'TEMP_LEAVE', label: '离岗' }
]

const currentTeam = computed(() =>
  teams.value.find(team => team.teamId === teamId.value)
)
const canEdit = computed(() => currentTeam.value?.canEdit === true)
const canChooseUnit = computed(() => ['WORK', 'DUTY'].includes(workStatus.value))
const isEventStatus = computed(() => ['EXTEND', 'TEMP_LEAVE'].includes(workStatus.value))
const eventDurationText = computed(() => {
  if (!eventStartTime.value || !eventEndTime.value) return '请选择开始和结束时间'
  const start = parseMinutes(eventStartTime.value)
  const end = parseMinutes(eventEndTime.value)
  if (start == null || end == null || end <= start) {
    return '结束时间需晚于开始时间'
  }
  return `时长 ${((end - start) / 60).toFixed(2).replace(/\.00$/, '')} 小时`
})
const filteredEmployees = computed(() => {
  const keyword = employeeKeyword.value.trim()
  if (!keyword) return employees.value
  return employees.value.filter(employee =>
    (employee.userName || '').includes(keyword) ||
    (employee.employeeId || '').includes(keyword)
  )
})

onMounted(loadTeams)

async function loadTeams() {
  try {
    const res = await getAttendanceTeams()
    teams.value = res.data || []
    const editable = teams.value.find(team => team.canEdit)
    teamId.value = editable?.teamId || teams.value[0]?.teamId || null
    await loadMembers()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  }
}

async function handleTeamChange() {
  resetForm()
  await loadMembers()
}

async function loadMembers() {
  if (!teamId.value) {
    employees.value = []
    return
  }
  try {
    const res = await getAttendanceMembers(teamId.value)
    employees.value = res.data || []
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  }
}

function handleSelectAll(checked) {
  selectedEmployeeIds.value = checked
    ? filteredEmployees.value.map(employee => employee.userId)
    : []
  updateSelectAllState()
}

function updateSelectAllState() {
  const filteredIds = filteredEmployees.value.map(employee => employee.userId)
  const selected = selectedEmployeeIds.value.filter(id => filteredIds.includes(id))
  selectAllEmployees.value = filteredIds.length > 0 && selected.length === filteredIds.length
  isIndeterminate.value = selected.length > 0 && selected.length < filteredIds.length
}

function toggleDate(date) {
  const index = selectedDates.value.indexOf(date)
  if (index >= 0) {
    selectedDates.value.splice(index, 1)
  } else {
    selectedDates.value.push(date)
  }
}

function selectCurrentMonth() {
  const year = calendarValue.value.getFullYear()
  const month = calendarValue.value.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  selectedDates.value = Array.from({ length: days }, (_, index) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`
  )
}

async function submitAttendance() {
  if (!canEdit.value) {
    ElMessage.warning('当前账号无权维护该班组考勤')
    return
  }
  if (!selectedEmployeeIds.value.length) {
    ElMessage.warning('请至少选择一名员工')
    return
  }
  if (!selectedDates.value.length) {
    ElMessage.warning('请至少选择一个日期')
    return
  }
  if (!selectedShiftType.value) {
    ElMessage.warning('请选择班次')
    return
  }

  submitting.value = true
  try {
    if (isEventStatus.value) {
      if (!eventStartTime.value || !eventEndTime.value) {
        ElMessage.warning('请选择延点或离岗的起止时间')
        return
      }
      const startMinutes = parseMinutes(eventStartTime.value)
      const endMinutes = parseMinutes(eventEndTime.value)
      if (startMinutes == null || endMinutes == null || endMinutes <= startMinutes) {
        ElMessage.warning('结束时间必须晚于开始时间')
        return
      }
      const records = buildEventRecords()
      await createAttendanceEventsBatch({ teamId: teamId.value, records })
      ElMessage.success(`已保存 ${records.length} 条${workStatus.value === 'EXTEND' ? '延点' : '离岗'}明细`)
    } else {
      const records = []
      selectedEmployeeIds.value.forEach(userId => {
        selectedDates.value.forEach(attendanceDate => {
          records.push({
            userId,
            attendanceDate,
            shiftType: selectedShiftType.value,
            workStatus: workStatus.value,
            attendanceUnit: canChooseUnit.value ? attendanceUnit.value : 'NONE',
            remark: remark.value
          })
        })
      })
      await saveAttendanceDays({ teamId: teamId.value, records })
      ElMessage.success(`已保存 ${records.length} 条考勤`)
    }
    selectedDates.value = []
    selectedEmployeeIds.value = []
    selectAllEmployees.value = false
    isIndeterminate.value = false
    remark.value = ''
    eventStartTime.value = ''
    eventEndTime.value = ''
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  selectedEmployeeIds.value = []
  selectedDates.value = []
  selectedShiftType.value = 'DAY'
  workStatus.value = 'WORK'
  attendanceUnit.value = 'FULL_DAY'
  remark.value = ''
  eventStartTime.value = ''
  eventEndTime.value = ''
  selectAllEmployees.value = false
  isIndeterminate.value = false
}

function buildEventRecords() {
  const records = []
  selectedEmployeeIds.value.forEach(userId => {
    selectedDates.value.forEach(attendanceDate => {
      records.push({
        userId,
        attendanceDate,
        shiftType: selectedShiftType.value,
        eventType: workStatus.value,
        startTime: `${attendanceDate} ${eventStartTime.value}:00`,
        endTime: `${attendanceDate} ${eventEndTime.value}:00`,
        remark: remark.value
      })
    })
  })
  return records
}

function parseMinutes(value) {
  if (!value) return null
  const [hour, minute] = value.split(':').map(Number)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return null
  return hour * 60 + minute
}
</script>

<style scoped>
.attendance-entry-page {
  padding: 16px;
  padding-bottom: 40px;
  min-height: 100vh;
  background: #f5f7fa;
}

.top-card {
  margin-bottom: 16px;
}

.top-bar,
.top-filters,
.entry-actions,
.section-title,
.calendar-actions,
.selection-summary,
.submit-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.top-bar {
  justify-content: space-between;
  margin-bottom: 14px;
}

.entry-grid {
  align-items: stretch;
  margin-bottom: 16px;
}

.entry-card {
  height: auto;
  min-height: 680px;
  border-radius: 8px;
  overflow: visible;
}

.entry-card :deep(.el-card__body) {
  height: auto;
  min-height: 600px;
  box-sizing: border-box;
  overflow: visible;
}

.employee-card :deep(.el-card__body),
.settings-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
}

.calendar-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
}

.section-title {
  font-weight: 600;
  color: #303133;
}

.employee-search {
  margin-bottom: 12px;
}

.select-all {
  padding: 10px 0 12px;
  border-bottom: 1px solid #ebeef5;
}

.employee-list {
  display: flex;
  flex-direction: column;
}

.employee-row {
  height: auto;
  padding: 10px 0;
  margin-right: 0;
  border-bottom: 1px solid #f2f3f5;
}

.employee-row :deep(.el-checkbox__label) {
  display: flex;
  flex-direction: column;
  white-space: normal;
}

.employee-name {
  color: #303133;
  font-weight: 500;
}

.employee-meta {
  margin-top: 2px;
  color: #909399;
  font-size: 12px;
}

.calendar-card .el-calendar {
  flex: 0 0 auto;
  min-height: 520px;
}

.calendar-cell {
  width: 34px;
  height: 34px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.calendar-cell.selected {
  background: #409eff;
  color: #fff;
  font-weight: 600;
}

.calendar-actions {
  justify-content: flex-start;
  margin-top: 10px;
}

.selected-count {
  margin-left: auto;
  color: #909399;
  font-size: 12px;
}

.shift-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.shift-option {
  width: 100%;
  display: grid;
  grid-template-columns: 40px 1fr;
  grid-template-rows: auto auto;
  align-items: center;
  padding: 13px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  text-align: left;
}

.shift-option .el-icon {
  grid-row: 1 / 3;
}

.shift-option.selected {
  border-color: #409eff;
  background: #ecf5ff;
  box-shadow: 0 0 0 1px #409eff inset;
}

.shift-name {
  color: #303133;
  font-size: 15px;
  font-weight: 600;
}

.shift-time {
  color: #909399;
  font-size: 12px;
}

.status-block {
  margin-top: 18px;
}

.block-label {
  margin-bottom: 10px;
  color: #606266;
  font-size: 13px;
}

.status-group {
  display: flex;
  flex-wrap: wrap;
}

.event-time-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.duration-preview {
  margin-top: 8px;
  color: #409eff;
  font-size: 12px;
}

.selection-summary {
  margin-top: auto;
  padding: 14px;
  border-radius: 6px;
  background: #f5f7fa;
  color: #606266;
}

.selection-summary strong {
  color: #303133;
}

.submit-row {
  justify-content: flex-end;
  margin-top: 16px;
}

.submit-row .el-button {
  min-width: 112px;
}

@media (max-width: 992px) {
  .entry-card {
    height: auto;
    min-height: 520px;
    margin-bottom: 16px;
  }

  .top-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
