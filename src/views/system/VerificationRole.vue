<template>
  <div class="verification-role-page">
    <div class="page-header">
      <div>
        <h2>验证角色范围</h2>
        <p>段长绑定工段，跟班验证员绑定班组，车间验证员绑定全车间。</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增角色</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="用户" min-width="160">
        <template #default="{ row }">{{ userName(row.userId) }}</template>
      </el-table-column>
      <el-table-column label="角色" width="180">
        <template #default="{ row }">{{ roleLabel(row.roleCode) }}</template>
      </el-table-column>
      <el-table-column label="范围" min-width="160">
        <template #default="{ row }">{{ scopeLabel(row) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isActive === 1 ? 'success' : 'info'">
            {{ row.isActive === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="有效期" min-width="210">
        <template #default="{ row }">{{ row.startDate || '长期' }} 至 {{ row.endDate || '长期' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="配置验证角色" width="520px" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="用户" prop="userId">
          <el-select v-model="form.userId" filterable placeholder="选择用户" style="width: 100%">
            <el-option
              v-for="user in users"
              :key="user.userId"
              :label="`${user.username}（${user.employeeId || user.phone || user.userId}）`"
              :value="user.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" prop="roleCode">
          <el-select v-model="form.roleCode" style="width: 100%" @change="handleRoleChange">
            <el-option label="段长" value="SECTION_LEADER" />
            <el-option label="跟班验证员" value="FOLLOWER_VERIFIER" />
            <el-option label="车间验证员" value="WORKSHOP_VERIFIER" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.roleCode !== 'WORKSHOP_VERIFIER'" label="范围" prop="scopeId">
          <el-select v-model="form.scopeId" style="width: 100%">
            <el-option
              v-for="item in currentScopeOptions"
              :key="item.scopeId"
              :label="item.scopeName"
              :value="Number(item.scopeId)"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.active" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getScopeOptions, getScopeRoles, saveScopeRole, deleteScopeRole } from '@/api/system/userScopeRole'
import { getUserList } from '@/api/user/userInfo'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const rows = ref([])
const users = ref([])
const sections = ref([])
const teams = ref([])
const formRef = ref()

const form = reactive({
  userId: null,
  roleCode: '',
  scopeType: '',
  scopeId: 0,
  active: true,
  startDate: '',
  endDate: ''
})

const rules = {
  userId: [{ required: true, message: '请选择用户', trigger: 'change' }],
  roleCode: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const currentScopeOptions = computed(() => (
  form.roleCode === 'SECTION_LEADER' ? sections.value : teams.value
))

const roleNames = {
  SECTION_LEADER: '段长',
  FOLLOWER_VERIFIER: '跟班验证员',
  WORKSHOP_VERIFIER: '车间验证员'
}

const roleLabel = code => roleNames[code] || code

const userName = userId => {
  const user = users.value.find(item => Number(item.userId) === Number(userId))
  return user ? user.username : `用户 ${userId}`
}

const scopeLabel = row => {
  if (row.roleCode === 'WORKSHOP_VERIFIER') return '制丝车间'
  const list = row.scopeType === 'SECTION' ? sections.value : teams.value
  const item = list.find(option => Number(option.scopeId) === Number(row.scopeId))
  return item ? item.scopeName : `${row.scopeType} ${row.scopeId}`
}

const loadUsers = async () => {
  const res = await getUserList({ pageNum: 1, pageSize: 1000 })
  users.value = res?.data?.list || []
}

const loadData = async () => {
  loading.value = true
  try {
    const [roleRes, optionRes] = await Promise.all([getScopeRoles(), getScopeOptions()])
    rows.value = roleRes.data || []
    sections.value = optionRes.data?.sections || []
    teams.value = optionRes.data?.teams || []
  } finally {
    loading.value = false
  }
}

const handleRoleChange = roleCode => {
  if (roleCode === 'WORKSHOP_VERIFIER') {
    form.scopeType = 'WORKSHOP'
    form.scopeId = 0
  } else if (roleCode === 'SECTION_LEADER') {
    form.scopeType = 'SECTION'
    form.scopeId = null
  } else {
    form.scopeType = 'TEAM'
    form.scopeId = null
  }
}

const openCreate = () => {
  resetForm()
  dialogVisible.value = true
}

const resetForm = () => {
  form.userId = null
  form.roleCode = ''
  form.scopeType = ''
  form.scopeId = 0
  form.active = true
  form.startDate = ''
  form.endDate = ''
  formRef.value?.clearValidate()
}

const save = async () => {
  await formRef.value.validate()
  if (form.roleCode !== 'WORKSHOP_VERIFIER' && !form.scopeId) {
    ElMessage.warning('请选择角色范围')
    return
  }
  saving.value = true
  try {
    await saveScopeRole(form)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    await loadData()
  } finally {
    saving.value = false
  }
}

const remove = async row => {
  await ElMessageBox.confirm('确认删除该验证角色？', '提示', { type: 'warning' })
  await deleteScopeRole(row.id)
  ElMessage.success('删除成功')
  await loadData()
}

onMounted(async () => {
  await Promise.all([loadUsers(), loadData()])
})
</script>

<style scoped>
.verification-role-page {
  padding: 20px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.page-header h2 {
  margin: 0 0 6px;
}
.page-header p {
  margin: 0;
  color: #909399;
  font-size: 13px;
}
</style>
