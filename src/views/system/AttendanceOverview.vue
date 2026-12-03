<template>
  <div class="overview-page">
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <div class="filters">
          <el-select
            v-model="selectedTeamId"
            placeholder="选择班组"
            style="width: 170px"
            :disabled="teams.length <= 1"
            @change="loadSummary"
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
            @change="loadSummary"
          />
          <el-input
            v-model="keyword"
            clearable
            placeholder="搜索姓名"
            style="width: 180px"
            @keyup.enter="loadSummary"
          />
          <el-button type="primary" @click="loadSummary">查询</el-button>
        </div>
        <el-button type="success" :loading="exporting" @click="handleExport">
          导出月度 Excel
        </el-button>
      </div>
    </el-card>

    <el-row :gutter="16" class="stats-row">
      <el-col :xs="24" :sm="8">
        <el-card shadow="never">
          <div class="stat-label">人员</div>
          <div class="stat-value">{{ rows.length }}</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-card shadow="never">
          <div class="stat-label">白班合计</div>
          <div class="stat-value day">{{ totalDayDays }}</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-card shadow="never">
          <div class="stat-label">中班合计</div>
          <div class="stat-value middle">{{ totalMiddleDays }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>{{ currentTeam?.teamName || '考勤汇总' }} {{ selectedMonth }}</span>
          <span class="hint">夜班计入中班，半天按 0.5 天统计</span>
        </div>
      </template>
      <el-table :data="rows" border stripe v-loading="loading">
        <el-table-column prop="userName" label="姓名" width="120" fixed />
        <el-table-column prop="teamName" label="班组" width="120" />
        <el-table-column prop="dayShiftDays" label="白班天数" width="120" align="right" />
        <el-table-column prop="middleShiftDays" label="中班天数" width="120" align="right" />
        <el-table-column prop="totalWorkDays" label="总出勤天数" width="130" align="right" />
        <el-table-column prop="extendHours" label="延点小时" width="120" align="right" />
        <el-table-column prop="tempLeaveHours" label="离岗小时" width="120" align="right" />
        <el-table-column prop="vacationHours" label="请假小时" width="120" align="right" />
        <el-table-column label="说明" min-width="180">
          <template #default>
            <span class="row-hint">NIGHT 计入中班</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  exportAttendanceMonth,
  getAttendanceSummary,
  getAttendanceTeams
} from '@/api/attendance/attendanceDay'

const teams = ref([])
const selectedTeamId = ref(null)
const selectedMonth = ref(currentMonth())
const keyword = ref('')
const rows = ref([])
const loading = ref(false)
const exporting = ref(false)

const currentTeam = computed(() =>
  teams.value.find(team => team.teamId === selectedTeamId.value)
)
const totalDayDays = computed(() =>
  rows.value.reduce((sum, row) => sum + Number(row.dayShiftDays || 0), 0).toFixed(1)
)
const totalMiddleDays = computed(() =>
  rows.value.reduce((sum, row) => sum + Number(row.middleShiftDays || 0), 0).toFixed(1)
)

onMounted(loadTeams)

async function loadTeams() {
  try {
    const res = await getAttendanceTeams()
    teams.value = res.data || []
    selectedTeamId.value = teams.value[0]?.teamId || null
    await loadSummary()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  }
}

async function loadSummary() {
  if (!selectedTeamId.value) {
    rows.value = []
    return
  }
  loading.value = true
  try {
    const res = await getAttendanceSummary({
      teamId: selectedTeamId.value,
      yearMonth: selectedMonth.value,
      keyword: keyword.value
    })
    rows.value = res.data || []
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  } finally {
    loading.value = false
  }
}

async function handleExport() {
  if (!selectedTeamId.value) return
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

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}
</script>

<style scoped>
.overview-page {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100vh;
}

.toolbar-card {
  margin-bottom: 12px;
}

.toolbar,
.filters,
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.stats-row {
  margin-bottom: 12px;
}

.stat-label {
  color: #909399;
  font-size: 13px;
}

.stat-value {
  margin-top: 8px;
  color: #303133;
  font-size: 26px;
  font-weight: 600;
}

.stat-value.day {
  color: #2f7d46;
}

.stat-value.middle {
  color: #9a6b00;
}

.hint,
.row-hint {
  color: #909399;
  font-size: 12px;
}
</style>
