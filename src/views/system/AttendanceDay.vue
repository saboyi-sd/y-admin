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
            placeholder="搜索姓名、工号、岗位"
            :prefix-icon="Search"
            class="employee-search"
          />
          <div class="tree-filters">
            <el-select v-model="memberFilters.sectionType" clearable placeholder="工段类型">
              <el-option
                v-for="item in sectionTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-select v-model="memberFilters.sectionName" clearable placeholder="工段">
              <el-option
                v-for="item in sectionNameOptions"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
            <el-select v-model="memberFilters.lineCode" clearable placeholder="线段">
              <el-option
                v-for="item in lineCodeOptions"
                :key="item"
                :label="lineCodeLabel(item)"
                :value="item"
              />
            </el-select>
            <el-select v-model="memberFilters.postName" clearable placeholder="岗位">
              <el-option
                v-for="item in postNameOptions"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </div>
          <div class="tree-actions">
            <el-button link type="primary" @click="selectFilteredMembers">
              全选当前筛选
            </el-button>
            <el-button link @click="clearMemberSelection">清空选择</el-button>
            <span class="tree-count">已选 {{ selectedEmployeeIds.length }} 人</span>
          </div>
          <el-scrollbar max-height="430px" class="member-tree-scroll">
            <el-tree
              ref="memberTreeRef"
              :data="memberTreeData"
              node-key="key"
              show-checkbox
              default-expand-all
              check-on-click-node
              empty-text="暂无匹配员工"
              @check="handleMemberTreeCheck"
            >
              <template #default="{ data }">
                <div v-if="data.type === 'employee'" class="tree-employee">
                  <div class="tree-employee-main">
                    <span class="tree-employee-name">{{ data.assignment.userName }}</span>
                    <el-tag
                      v-if="data.assignment.assignmentType"
                      size="small"
                      :type="data.assignment.assignmentType === 'SUPPORT' ? 'warning' : 'info'"
                    >
                      {{ data.assignment.assignmentType === 'SUPPORT' ? '支援岗' : '主岗' }}
                    </el-tag>
                    <el-tag v-else size="small" type="info" effect="plain">
                      未配置
                    </el-tag>
                  </div>
                  <div class="tree-employee-meta">
                    {{ data.assignment.employeeId || '-' }}
                    · {{ data.assignment.postName || '未配置岗位' }}
                    <template v-if="data.assignment.lineCode">
                      · {{ lineCodeLabel(data.assignment.lineCode) }}
                    </template>
                  </div>
                </div>
                <div v-else class="tree-group-label">
                  {{ data.label }}
                  <span v-if="data.count" class="tree-node-count">{{ data.count }}</span>
                </div>
              </template>
            </el-tree>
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
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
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
  getAttendanceMemberAssignments,
  getAttendanceTeams,
  saveAttendanceDays
} from '@/api/attendance/attendanceDay'

const router = useRouter()
const teams = ref([])
const teamId = ref(null)
const memberAssignments = ref([])
const employeeKeyword = ref('')
const selectedAssignments = ref([])
const memberTreeRef = ref(null)
const calendarValue = ref(new Date())
const selectedDates = ref([])
const selectedShiftType = ref('DAY')
const workStatus = ref('WORK')
const attendanceUnit = ref('FULL_DAY')
const remark = ref('')
const eventStartTime = ref('')
const eventEndTime = ref('')
const submitting = ref(false)
const memberFilters = reactive({
  sectionType: '',
  sectionName: '',
  lineCode: '',
  postName: ''
})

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
const filteredMemberAssignments = computed(() => {
  const keyword = employeeKeyword.value.trim()
  return memberAssignments.value.filter(item => {
    if (memberFilters.sectionType && item.sectionType !== memberFilters.sectionType) return false
    if (memberFilters.sectionName && item.sectionName !== memberFilters.sectionName) return false
    if (memberFilters.lineCode && item.lineCode !== memberFilters.lineCode) return false
    if (memberFilters.postName && item.postName !== memberFilters.postName) return false
    if (!keyword) return true
    return [
      item.userName,
      item.employeeId,
      item.sectionName,
      item.postName,
      item.lineCode
    ].some(value => String(value || '').includes(keyword))
  })
})

const sectionTypeOptions = computed(() => {
  const map = new Map()
  memberAssignments.value.forEach(item => {
    if (item.sectionType) {
      map.set(item.sectionType, item.sectionTypeName || sectionTypeLabel(item.sectionType))
    }
  })
  return Array.from(map, ([value, label]) => ({ value, label }))
})

const sectionNameOptions = computed(() => uniqueValues(
  memberAssignments.value
    .filter(item => !memberFilters.sectionType || item.sectionType === memberFilters.sectionType)
    .map(item => item.sectionName)
))

const lineCodeOptions = computed(() => uniqueValues(
  memberAssignments.value
    .filter(item => !memberFilters.sectionType || item.sectionType === memberFilters.sectionType)
    .filter(item => !memberFilters.sectionName || item.sectionName === memberFilters.sectionName)
    .map(item => item.lineCode)
))

const postNameOptions = computed(() => uniqueValues(
  memberAssignments.value
    .filter(item => !memberFilters.sectionType || item.sectionType === memberFilters.sectionType)
    .filter(item => !memberFilters.sectionName || item.sectionName === memberFilters.sectionName)
    .filter(item => !memberFilters.lineCode || item.lineCode === memberFilters.lineCode)
    .map(item => item.postName)
))

const memberTreeData = computed(() => buildMemberTree(filteredMemberAssignments.value))
const selectedEmployeeIds = computed(() =>
  Array.from(new Set(selectedAssignments.value.map(item => item.userId)))
)

onMounted(loadTeams)

watch(
  () => [
    memberFilters.sectionType,
    memberFilters.sectionName,
    memberFilters.lineCode,
    memberFilters.postName,
    employeeKeyword.value
  ],
  () => {
    if (memberFilters.sectionName
        && !sectionNameOptions.value.includes(memberFilters.sectionName)) {
      memberFilters.sectionName = ''
    }
    if (memberFilters.lineCode
        && !lineCodeOptions.value.includes(memberFilters.lineCode)) {
      memberFilters.lineCode = ''
    }
    if (memberFilters.postName
        && !postNameOptions.value.includes(memberFilters.postName)) {
      memberFilters.postName = ''
    }
    nextTick(restoreTreeChecks)
  }
)

watch(memberTreeData, () => nextTick(restoreTreeChecks))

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
    memberAssignments.value = []
    return
  }
  try {
    const res = await getAttendanceMemberAssignments(teamId.value)
    memberAssignments.value = res.data || []
    selectedAssignments.value = []
    await nextTick()
    restoreTreeChecks()
  } catch (error) {
    // 通用请求错误已由 request.js 统一提示。
  }
}

function handleMemberTreeCheck() {
  if (!memberTreeRef.value) return
  const visibleAssignments = flattenEmployeeNodes(memberTreeData.value)
  const visibleUserIds = new Set(visibleAssignments.map(item => item.userId))
  const hiddenSelections = selectedAssignments.value.filter(
    item => !visibleUserIds.has(item.userId)
  )
  const checkedAssignments = memberTreeRef.value
    .getCheckedNodes(true)
    .filter(node => node.type === 'employee')
    .map(node => node.assignment)
  const normalized = normalizeAssignmentSelection([
    ...hiddenSelections,
    ...checkedAssignments
  ])
  if (normalized.duplicate) {
    ElMessage.warning('同一员工选择了多个岗位，已只保留一个岗位')
  }
  selectedAssignments.value = normalized.assignments
  nextTick(restoreTreeChecks)
}

function selectFilteredMembers() {
  const normalized = normalizeAssignmentSelection([
    ...selectedAssignments.value,
    ...pickPrimaryAssignments(filteredMemberAssignments.value)
  ])
  selectedAssignments.value = normalized.assignments
  nextTick(restoreTreeChecks)
}

function clearMemberSelection() {
  selectedAssignments.value = []
  memberTreeRef.value?.setCheckedKeys([])
}

function restoreTreeChecks() {
  if (!memberTreeRef.value) return
  memberTreeRef.value.setCheckedKeys(
    selectedAssignments.value.map(item => assignmentKey(item))
  )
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
    clearMemberSelection()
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
  clearMemberSelection()
  selectedDates.value = []
  selectedShiftType.value = 'DAY'
  workStatus.value = 'WORK'
  attendanceUnit.value = 'FULL_DAY'
  remark.value = ''
  eventStartTime.value = ''
  eventEndTime.value = ''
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

function buildMemberTree(assignments) {
  const roots = new Map()
  const rootOrder = ['LEAF', 'SILK', 'STEM', 'COMMON', 'UNASSIGNED']
  const rootLabels = {
    LEAF: '叶线',
    SILK: '丝线',
    STEM: '梗线',
    COMMON: '公共岗位',
    UNASSIGNED: '未配置岗位'
  }

  assignments.forEach(item => {
    const employeeNode = {
      key: assignmentKey(item),
      type: 'employee',
      label: item.userName,
      assignment: item
    }
    if (!item.postId) {
      addNodeChild(ensureRoot(roots, 'UNASSIGNED', rootLabels), employeeNode)
      return
    }

    const isCommon = item.lineScope === 'ALL'
      || !item.lineCode
      || item.sectionType === 'OTHER'
      || !item.sectionType
    if (isCommon) {
      const commonRoot = ensureRoot(roots, 'COMMON', rootLabels)
      const postKey = `common-post:${item.postId}`
      const postNode = ensureChild(commonRoot, postKey, item.postName || '公共岗位')
      addNodeChild(postNode, employeeNode)
      return
    }

    const rootKey = item.sectionType === 'LEAF'
      ? 'LEAF'
      : item.sectionType === 'SILK' ? 'SILK' : 'STEM'
    const root = ensureRoot(roots, rootKey, rootLabels)
    const sectionKey = `${rootKey}-section:${item.sectionId}`
    const sectionNode = ensureChild(root, sectionKey, item.sectionName || '未分类工段')
    const lineKey = `${sectionKey}-line:${item.lineCode}`
    const lineNode = ensureChild(sectionNode, lineKey, lineCodeLabel(item.lineCode))
    const postKey = `${lineKey}-post:${item.postId}`
    const postNode = ensureChild(lineNode, postKey, item.postName || '未配置岗位')
    addNodeChild(postNode, employeeNode)
  })

  return rootOrder
    .map(key => roots.get(key))
    .filter(Boolean)
    .map(node => finalizeTreeNode(node))
}

function ensureRoot(roots, key, labels) {
  if (!roots.has(key)) {
    roots.set(key, {
      key: `group:${key}`,
      type: 'group',
      label: labels[key],
      children: [],
      childMap: new Map()
    })
  }
  return roots.get(key)
}

function ensureChild(parent, key, label) {
  if (!parent.childMap.has(key)) {
    const node = {
      key,
      type: 'group',
      label,
      children: [],
      childMap: new Map()
    }
    parent.children.push(node)
    parent.childMap.set(key, node)
  }
  return parent.childMap.get(key)
}

function addNodeChild(parent, child) {
  if (child.type === 'employee') {
    parent.children.push(child)
    return
  }
}

function finalizeTreeNode(node) {
  if (node.type === 'employee') {
    return node
  }
  const children = node.children
    .map(finalizeTreeNode)
    .sort((left, right) => {
      if (left.type !== right.type) return left.type === 'group' ? -1 : 1
      return String(left.label).localeCompare(String(right.label), 'zh-CN')
    })
  return {
    key: node.key,
    type: node.type,
    label: node.label,
    children,
    count: countEmployeeNodes(children)
  }
}

function countEmployeeNodes(nodes) {
  return nodes.reduce((total, node) => {
    if (node.type === 'employee') return total + 1
    return total + (node.count || 0)
  }, 0)
}

function flattenEmployeeNodes(nodes) {
  const result = []
  nodes.forEach(node => {
    if (node.type === 'employee') {
      result.push(node.assignment)
    } else if (node.children) {
      result.push(...flattenEmployeeNodes(node.children))
    }
  })
  return result
}

function normalizeAssignmentSelection(assignments) {
  const uniqueMap = new Map()
  assignments.forEach(item => uniqueMap.set(assignmentKey(item), item))
  const grouped = new Map()
  uniqueMap.forEach(item => {
    if (!grouped.has(item.userId)) grouped.set(item.userId, [])
    grouped.get(item.userId).push(item)
  })
  const result = []
  let duplicate = false
  grouped.forEach(items => {
    if (items.length > 1) duplicate = true
    const primary = items.find(item => item.assignmentType === 'PRIMARY')
    result.push(primary || items[0])
  })
  return { assignments: result, duplicate }
}

function pickPrimaryAssignments(assignments) {
  return normalizeAssignmentSelection(assignments).assignments
}

function assignmentKey(item) {
  return item.assignmentId
    ? `assignment:${item.assignmentId}`
    : `user:${item.userId}:post:${item.postId || 0}:line:${item.lineCode || ''}`
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(value => value != null && value !== '')))
    .sort((left, right) => String(left).localeCompare(String(right), 'zh-CN'))
}

function sectionTypeLabel(sectionType) {
  return {
    LEAF: '叶线',
    SILK: '丝线',
    STEM: '梗线',
    OTHER: '其他'
  }[sectionType] || sectionType
}

function lineCodeLabel(lineCode) {
  if (!lineCode) return ''
  const labels = {
    LEAF_A: 'A线',
    LEAF_B: 'B线',
    SILK_A: 'A线',
    SILK_B_C: 'B/C线'
  }
  return labels[lineCode]
    || (String(lineCode).endsWith('线') ? String(lineCode) : `${lineCode}线`)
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

.tree-filters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}

.tree-filters :deep(.el-select) {
  width: 100%;
}

.tree-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0 12px;
  border-bottom: 1px solid #ebeef5;
}

.tree-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}

.tree-count {
  margin-left: auto;
  color: #909399;
  font-size: 12px;
}

.member-tree-scroll {
  min-height: 260px;
}

.tree-employee {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 4px 0;
}

.tree-employee-main {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.tree-employee-name {
  color: #303133;
  font-weight: 500;
}

.tree-employee-meta {
  margin-top: 2px;
  color: #909399;
  font-size: 11px;
  white-space: normal;
}

.tree-group-label {
  color: #303133;
  font-weight: 600;
}

.tree-node-count {
  margin-left: 6px;
  color: #909399;
  font-size: 11px;
  font-weight: 400;
}

.member-tree-scroll :deep(.el-tree-node__content) {
  min-height: 34px;
  height: auto;
  padding-top: 3px;
  padding-bottom: 3px;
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
