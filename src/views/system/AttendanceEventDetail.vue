<template>
  <div class="event-page">
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <div class="filters">
          <el-select
            v-model="query.teamId"
            placeholder="选择班组"
            style="width: 160px"
            @change="handleTeamChange"
          >
            <el-option
              v-for="team in teams"
              :key="team.teamId"
              :label="team.teamName"
              :value="team.teamId"
            />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
            @change="handleSearch"
          />
          <el-select
            v-model="query.eventType"
            clearable
            placeholder="明细类型"
            style="width: 130px"
            @change="handleSearch"
          >
            <el-option label="延点" value="EXTEND" />
            <el-option label="离岗" value="TEMP_LEAVE" />
          </el-select>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </div>
        <el-button
          type="primary"
          :icon="Plus"
          :disabled="!canEdit"
          @click="openCreate"
        >
          新增明细
        </el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table :data="events" border stripe v-loading="loading">
        <el-table-column prop="userName" label="姓名" width="110" />
        <el-table-column prop="groupName" label="班组" width="110" />
        <el-table-column prop="attendanceDate" label="考勤日期" width="120" />
        <el-table-column label="班次" width="90">
          <template #default="{ row }">{{ shiftLabel(row.shiftType) }}</template>
        </el-table-column>
        <el-table-column label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.eventType === 'EXTEND' ? 'warning' : 'danger'">
              {{ eventTypeLabel(row.eventType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="开始时间" width="175">
          <template #default="{ row }">{{ formatDateTime(row.startTime) }}</template>
        </el-table-column>
        <el-table-column label="结束时间" width="175">
          <template #default="{ row }">{{ formatDateTime(row.endTime) }}</template>
        </el-table-column>
        <el-table-column prop="durationHours" label="时长(小时)" width="110" />
        <el-table-column prop="remark" label="原因" min-width="180" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="!canEdit" @click="openEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" :disabled="!canEdit" @click="handleVoid(row)">
              作废
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSearch"
          @current-change="loadEvents"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '编辑延点/离岗明细' : '新增延点/离岗明细'"
      width="560px"
      destroy-on-close
    >
      <el-form :model="form" label-width="92px">
        <el-form-item label="员工" required>
          <el-select
            v-model="form.userId"
            filterable
            placeholder="请选择员工"
            style="width: 100%"
          >
            <el-option
              v-for="member in members"
              :key="member.userId"
              :label="`${member.userName} ${member.employeeId || ''}`"
              :value="member.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考勤日期" required>
          <el-date-picker
            v-model="form.attendanceDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="班次" required>
          <el-radio-group v-model="form.shiftType">
            <el-radio label="DAY">白班</el-radio>
            <el-radio label="MID">中班</el-radio>
            <el-radio label="NIGHT">夜班</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="明细类型" required>
          <el-radio-group v-model="form.eventType">
            <el-radio label="EXTEND">延点</el-radio>
            <el-radio label="TEMP_LEAVE">离岗</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="开始时间" required>
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" required>
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="原因">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  createAttendanceEvent,
  getAttendanceEvents,
  getAttendanceMembers,
  getAttendanceTeams,
  updateAttendanceEvent,
  voidAttendanceEvent
} from '@/api/attendance/attendanceDay'

const teams = ref([])
const members = ref([])
const events = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const total = ref(0)
const dateRange = ref(currentMonthRange())

const query = reactive({
  teamId: null,
  eventType: '',
  startDate: dateRange.value[0],
  endDate: dateRange.value[1],
  pageNum: 1,
  pageSize: 20
})

const form = reactive(emptyForm())
const currentTeam = computed(() =>
  teams.value.find(team => team.teamId === query.teamId)
)
const canEdit = computed(() => currentTeam.value?.canEdit === true)

onMounted(async () => {
  await loadTeams()
  await loadEvents()
})

async function loadTeams() {
  try {
    const res = await getAttendanceTeams()
    teams.value = res.data || []
    const editable = teams.value.find(team => team.canEdit)
    query.teamId = editable?.teamId || teams.value[0]?.teamId || null
    if (query.teamId) {
      await loadMembers()
    }
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  }
}

async function loadMembers() {
  if (!query.teamId) return
  const res = await getAttendanceMembers(query.teamId)
  members.value = res.data || []
}

async function handleTeamChange() {
  query.pageNum = 1
  await loadMembers()
  await loadEvents()
}

async function loadEvents() {
  if (!query.teamId) return
  loading.value = true
  try {
    const res = await getAttendanceEvents({
      ...query,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    })
    events.value = res.data.list || []
    total.value = res.data.total || 0
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.pageNum = 1
  loadEvents()
}

function openCreate() {
  if (!canEdit.value) return
  Object.assign(form, emptyForm(), {
    teamId: query.teamId,
    attendanceDate: dateRange.value?.[0] || today()
  })
  dialogVisible.value = true
}

function openEdit(row) {
  Object.assign(form, {
    id: row.id,
    teamId: row.teamId,
    userId: row.userId,
    attendanceDate: row.attendanceDate,
    shiftType: row.shiftType,
    eventType: row.eventType,
    startTime: formatDateTime(row.startTime),
    endTime: formatDateTime(row.endTime),
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

async function saveForm() {
  if (!form.userId || !form.attendanceDate || !form.startTime || !form.endTime) {
    ElMessage.warning('请填写员工、日期、开始时间和结束时间')
    return
  }
  saving.value = true
  try {
    if (form.id) {
      await updateAttendanceEvent(form.id, { ...form })
    } else {
      await createAttendanceEvent({ ...form })
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    await loadEvents()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    saving.value = false
  }
}

async function handleVoid(row) {
  try {
    await ElMessageBox.confirm(
      `确定作废 ${row.userName} ${row.attendanceDate} 的${eventTypeLabel(row.eventType)}记录吗？`,
      '确认作废',
      { type: 'warning' }
    )
    await voidAttendanceEvent(row.id)
    ElMessage.success('已作废')
    await loadEvents()
  } catch (error) {
    if (error !== 'cancel') {
      // 通用请求错误已由 request.js 统一提示。
    }
  }
}

function emptyForm() {
  return {
    id: null,
    teamId: null,
    userId: null,
    attendanceDate: today(),
    shiftType: 'DAY',
    eventType: 'EXTEND',
    startTime: '',
    endTime: '',
    remark: ''
  }
}

function shiftLabel(value) {
  return { DAY: '白班', MID: '中班', NIGHT: '夜班' }[value] || value
}

function eventTypeLabel(value) {
  return { EXTEND: '延点', TEMP_LEAVE: '离岗', VACATION: '请假' }[value] || value
}

function formatDateTime(value) {
  if (!value) return ''
  return String(value).replace('T', ' ').slice(0, 19)
}

function today() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function currentMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const last = new Date(year, month + 1, 0).getDate()
  return [
    `${year}-${String(month + 1).padStart(2, '0')}-01`,
    `${year}-${String(month + 1).padStart(2, '0')}-${String(last).padStart(2, '0')}`
  ]
}
</script>

<style scoped>
.event-page {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}

.toolbar-card {
  margin-bottom: 12px;
}

.toolbar,
.filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

@media (max-width: 900px) {
  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
