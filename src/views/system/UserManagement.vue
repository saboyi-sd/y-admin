<template>
  <div class="user-management">
    <div class="filter-container">
      <el-form :model="queryParams" ref="queryFormRef" :inline="true">
        <el-form-item label="姓名" prop="username">
          <el-input
            v-model="queryParams.username"
            placeholder="请输入姓名"
            clearable
            style="width: 220px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery" :icon="Search">搜索</el-button>
          <el-button @click="resetQuery" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="operation-container">
      <el-button type="primary" @click="handleAdd" :icon="Plus">新增员工</el-button>
      <el-button
        type="danger"
        :disabled="isMultiple || deleting"
        :loading="deleting"
        @click="handleDelete"
        :icon="Delete"
      >
        批量删除
      </el-button>
    </div>

    <div class="table-container">
      <el-table
        ref="userTableRef"
        v-loading="loading"
        :data="userList"
        row-key="userId"
        @selection-change="handleSelectionChange"
        border
        stripe
      >
        <el-table-column
          type="selection"
          width="52"
          align="center"
          :selectable="isRowSelectable"
        />
        <el-table-column label="姓名" prop="username" min-width="100" fixed="left" />
        <el-table-column label="工号" prop="employeeId" min-width="110" />
        <el-table-column label="手机号" prop="phone" min-width="130" />
        <el-table-column label="班组" min-width="140">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.className || '-' }}</div>
            <div v-if="row.classRole" class="cell-secondary">{{ row.classRole }}</div>
          </template>
        </el-table-column>
        <el-table-column label="管理组" min-width="140">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.groupName || '-' }}</div>
            <div v-if="row.groupRole" class="cell-secondary">{{ row.groupRole }}</div>
          </template>
        </el-table-column>
        <el-table-column label="党支部分组" min-width="170">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.partyName || '-' }}</div>
            <div v-if="row.partyRole" class="cell-secondary">{{ row.partyRole }}</div>
            <div v-if="row.partyGroupName" class="cell-secondary">
              {{ row.partyGroupName }}{{ row.partyGroupRole ? ` · ${row.partyGroupRole}` : '' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="岗位" min-width="170">
          <template #default="{ row }">
            <div class="cell-primary">{{ row.postName || '-' }}</div>
            <div v-if="row.sectionName" class="cell-secondary">{{ row.sectionName }}</div>
            <div v-if="row.supportName" class="cell-secondary">辅：{{ row.supportName }}</div>
          </template>
        </el-table-column>
        <el-table-column label="生产线" prop="line" width="90" align="center">
          <template #default="{ row }">{{ row.line || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right" align="center">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="handleEdit(row)" :icon="Edit">
              编辑
            </el-button>
            <el-button
              size="small"
              type="danger"
              :icon="Delete"
              :disabled="row.userId === currentUserId || deleting"
              @click="handleDeleteRow(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getList"
          @current-change="getList"
        />
      </div>
    </div>

    <el-dialog
      :title="dialog.title"
      v-model="dialog.visible"
      width="min(920px, 94vw)"
      class="user-dialog"
      destroy-on-close
      @closed="handleDialogClosed"
    >
      <el-form
        ref="userFormRef"
        :model="form"
        :rules="rules"
        label-width="96px"
        class="user-form"
      >
        <el-divider content-position="left">基本信息</el-divider>
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="姓名" prop="username">
              <el-input v-model="form.username" placeholder="请输入姓名" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="工号" prop="employeeId">
              <el-input v-model="form.employeeId" placeholder="请输入工号" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="出生日期" prop="birthday">
              <el-date-picker
                v-model="form.birthday"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择出生日期"
                :disabled-date="disableFutureDate"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col v-if="isEdit" :xs="24" :sm="12">
            <el-form-item label="登录密码" prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="留空则不修改密码"
                show-password
                maxlength="50"
              />
            </el-form-item>
          </el-col>
          <el-col v-else :xs="24" :sm="12">
            <el-form-item label="初始密码" prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入初始密码"
                show-password
                maxlength="50"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">组织归属</el-divider>
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="管理组" prop="groupId">
              <el-select
                v-model="form.groupId"
                placeholder="请选择管理组"
                clearable
                filterable
                @change="handleGroupChange"
              >
                <el-option
                  v-for="item in groupList"
                  :key="item.id"
                  :label="item.orgName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="管理角色" prop="groupRole">
              <el-select
                v-model="form.groupRole"
                placeholder="请选择管理角色"
                :disabled="!form.groupId"
                clearable
              >
                <el-option
                  v-for="item in managementRoleList"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.roleName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="班组" prop="classId">
              <el-select
                v-model="form.classId"
                placeholder="请选择班组"
                clearable
                filterable
                @change="handleClassChange"
              >
                <el-option
                  v-for="item in classList"
                  :key="item.id"
                  :label="item.orgName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="班组角色" prop="classRole">
              <el-select
                v-model="form.classRole"
                placeholder="请选择班组角色"
                :disabled="!form.classId"
                clearable
              >
                <el-option
                  v-for="item in teamRoleList"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.roleName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="所属工段" prop="sectionId">
              <el-select
                v-model="form.sectionId"
                placeholder="请先选择班组"
                clearable
                filterable
                :disabled="!form.classId"
                @change="handleSectionChange"
              >
                <el-option
                  v-for="item in availableSections"
                  :key="item.id"
                  :label="item.orgName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="党支部" prop="partyId">
              <el-select
                v-model="form.partyId"
                placeholder="请选择党支部"
                clearable
                filterable
                @change="handlePartyChange"
              >
                <el-option
                  v-for="item in partyList"
                  :key="item.id"
                  :label="item.orgName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="党内职务" prop="partyRole">
              <el-select
                v-model="form.partyRole"
                placeholder="请选择党内职务"
                :disabled="!form.partyId"
                clearable
              >
                <el-option
                  v-for="item in partyRoleList"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.roleName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="党小组" prop="partyGroupId">
              <el-select
                v-model="form.partyGroupId"
                placeholder="请先选择党支部"
                clearable
                filterable
                :disabled="!form.partyId"
                @change="handlePartyGroupChange"
              >
                <el-option
                  v-for="item in availablePartyGroups"
                  :key="item.id"
                  :label="item.orgName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="小组职务" prop="partyGroupRole">
              <el-select
                v-model="form.partyGroupRole"
                placeholder="请选择小组职务"
                :disabled="!form.partyGroupId"
                clearable
              >
                <el-option
                  v-for="item in partyGroupRoleList"
                  :key="item.id"
                  :label="item.roleName"
                  :value="item.roleName"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">岗位信息</el-divider>
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="主岗位" prop="postId">
              <el-select
                v-model="form.postId"
                placeholder="请先选择班组和工段"
                clearable
                filterable
                :disabled="!form.sectionId"
                @change="handlePostChange"
              >
                <el-option
                  v-for="item in availablePosts"
                  :key="item.id"
                  :label="item.postName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="辅岗位" prop="supportId">
              <el-select
                v-model="form.supportId"
                placeholder="请选择辅岗位"
                clearable
                filterable
                :disabled="!form.postId"
                @change="handleSupportChange"
              >
                <el-option
                  v-for="item in availableSupportPosts"
                  :key="item.id"
                  :label="item.postName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="主岗线别" prop="line">
              <el-tag v-if="form.postId && isPrimaryLineNeutral" type="info">不分线</el-tag>
              <el-radio-group v-else-if="form.postId" v-model="form.line">
                <el-radio v-for="option in lineOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
              <span v-else class="line-placeholder">请先选择主岗位</span>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="辅岗线别" prop="supportLine">
              <el-tag v-if="form.supportId && isSupportLineNeutral" type="info">不分线</el-tag>
              <el-radio-group v-else-if="form.supportId" v-model="form.supportLine">
                <el-radio v-for="option in lineOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
              <span v-else class="line-placeholder">请先选择辅岗位</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="dialog.loading">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus, Refresh, Search } from '@element-plus/icons-vue'
import {
  addUser,
  deleteUsers,
  getOrgOptions,
  getOrgRoles,
  getPostOptions,
  getUserList,
  updateUser
} from '@/api/user/userInfo'

const loading = ref(false)
const deleting = ref(false)
const userList = ref([])
const total = ref(0)
const ids = ref([])
const userTableRef = ref()
const currentUserId = computed(() => Number(localStorage.getItem('userId')))

const groupList = ref([])
const classList = ref([])
const sectionList = ref([])
const partyList = ref([])
const partyGroupList = ref([])
const postList = ref([])
const managementRoleList = ref([])
const teamRoleList = ref([])
const partyRoleList = ref([])
const partyGroupRoleList = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  username: '',
  userId: Number(localStorage.getItem('userId'))
})

const emptyForm = () => ({
  id: null,
  username: '',
  employeeId: '',
  password: '',
  phone: '',
  birthday: null,
  groupId: null,
  groupRole: '',
  classId: null,
  classRole: '',
  sectionId: null,
  partyId: null,
  partyRole: '',
  partyGroupId: null,
  partyGroupRole: '',
  postId: null,
  supportId: null,
  line: null,
  supportLine: null
})

const form = reactive(emptyForm())
const dialog = reactive({
  visible: false,
  title: '',
  type: 'add',
  loading: false
})

const isEdit = computed(() => dialog.type === 'edit')
const availableSections = computed(() => {
  if (!form.classId) return []
  return sectionList.value.filter(item => Number(item.parentId) === Number(form.classId))
})
const availablePartyGroups = computed(() => {
  if (!form.partyId) return []
  return partyGroupList.value.filter(item => Number(item.parentId) === Number(form.partyId))
})
const availablePosts = computed(() => {
  if (!form.sectionId) return []
  return postList.value.filter(item => Number(item.sectionId) === Number(form.sectionId))
})
const availableSupportPosts = computed(() =>
  availablePosts.value.filter(item => item.id !== form.postId)
)
const selectedSection = computed(() =>
  sectionList.value.find(item => Number(item.id) === Number(form.sectionId))
)
const lineOptions = computed(() => {
  const sectionName = selectedSection.value?.orgName || ''
  if (sectionName.includes('切丝段')) {
    return [
      { value: 'A', label: 'A线' },
      { value: 'B', label: 'B线' },
      { value: 'C', label: 'C线' }
    ]
  }
  if (sectionName.includes('掺配加香段')) {
    return [
      { value: 'A', label: 'A线' },
      { value: 'B/C', label: 'B/C线' }
    ]
  }
  return [
    { value: 'A', label: 'A线' },
    { value: 'B', label: 'B线' }
  ]
})
const primaryPost = computed(() =>
  postList.value.find(item => Number(item.id) === Number(form.postId))
)
const supportPost = computed(() =>
  postList.value.find(item => Number(item.id) === Number(form.supportId))
)
const publicLineNeutralPosts = new Set([
  '预混柜',
  '储叶柜',
  '混丝柜',
  '丝库',
  '膨化烟丝掺兑'
])
const isPostLineNeutral = post => {
  if (post?.lineScope) {
    return post.lineScope === 'ALL'
  }
  // 兼容尚未升级、不返回 lineScope 的旧后端。
  return publicLineNeutralPosts.has(post?.postName)
}
const isPrimaryLineNeutral = computed(() => isPostLineNeutral(primaryPost.value))
const isSupportLineNeutral = computed(() => isPostLineNeutral(supportPost.value))

const validatePassword = (rule, value, callback) => {
  if (!isEdit.value && !value) {
    callback(new Error('请输入初始密码'))
    return
  }
  if (value && value.length < 6) {
    callback(new Error('密码长度不能少于6位'))
    return
  }
  callback()
}

const validatePhone = (rule, value, callback) => {
  if (value && !/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入正确的手机号'))
    return
  }
  callback()
}

const rules = {
  username: [
    { required: true, message: '姓名不能为空', trigger: 'blur' },
    { min: 2, max: 50, message: '姓名长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  employeeId: [
    { required: true, message: '工号不能为空', trigger: 'blur' },
    { max: 30, message: '工号不能超过30个字符', trigger: 'blur' }
  ],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  phone: [{ validator: validatePhone, trigger: 'blur' }]
}

const queryFormRef = ref()
const userFormRef = ref()
const isMultiple = computed(() => ids.value.length === 0)

const getList = async () => {
  loading.value = true
  try {
    queryParams.userId = Number(localStorage.getItem('userId'))
    const res = await getUserList(queryParams)
    userList.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (error) {
    userList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const loadOptions = async () => {
  const responses = await Promise.all([
    getOrgOptions('management'),
    getOrgOptions('team'),
    getOrgOptions('section'),
    getOrgOptions('party_branch'),
    getOrgOptions('party_group'),
    getPostOptions(),
    getOrgRoles('management'),
    getOrgRoles('team'),
    getOrgRoles('party_branch'),
    getOrgRoles('party_group')
  ])
  const [
    groups,
    classes,
    sections,
    parties,
    partyGroups,
    posts,
    managementRoles,
    teamRoles,
    partyRoles,
    partyGroupRoles
  ] = responses.map(response => response.data || [])

  groupList.value = groups
  classList.value = classes
  sectionList.value = sections
  partyList.value = parties
  partyGroupList.value = partyGroups
  postList.value = posts
  managementRoleList.value = managementRoles
  teamRoleList.value = teamRoles
  partyRoleList.value = partyRoles
  partyGroupRoleList.value = partyGroupRoles
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const handleSelectionChange = selection => {
  ids.value = selection.map(item => item.userId)
}

const isRowSelectable = row => Number(row.userId) !== currentUserId.value

const handleAdd = async () => {
  try {
    await loadOptions()
    Object.assign(form, emptyForm())
    dialog.type = 'add'
    dialog.title = '新增员工'
    dialog.visible = true
  } catch (error) {
    // 统一请求层已显示失败原因。
  }
}

const handleEdit = async row => {
  try {
    await loadOptions()
    Object.assign(form, {
      ...emptyForm(),
      id: row.userId,
      username: row.username || '',
      employeeId: row.employeeId || '',
      phone: row.phone || '',
      birthday: row.birthday || null,
      groupId: row.groupId ?? null,
      groupRole: row.groupRole || '',
      classId: row.classId ?? null,
      classRole: row.classRole || '',
      sectionId: row.sectionId ?? null,
      partyId: row.partyId ?? null,
      partyRole: row.partyRole || '',
      partyGroupId: row.partyGroupId ?? null,
      partyGroupRole: row.partyGroupRole || '',
      postId: row.postId ?? null,
      supportId: row.supportId ?? null,
      line: row.line || null,
      supportLine: row.supportLine || null
    })
    dialog.type = 'edit'
    dialog.title = '修改员工'
    dialog.visible = true
  } catch (error) {
    // 统一请求层已显示失败原因。
  }
}

const handleGroupChange = value => {
  form.groupRole = value ? form.groupRole || '成员' : ''
}

const handleClassChange = value => {
  form.classRole = value ? form.classRole || '成员' : ''
  form.sectionId = null
  form.postId = null
  form.supportId = null
  form.line = null
  form.supportLine = null
}

const handleSectionChange = () => {
  form.postId = null
  form.supportId = null
  form.line = null
  form.supportLine = null
}

const handlePartyChange = value => {
  form.partyRole = value ? form.partyRole || '成员' : ''
  form.partyGroupId = null
  form.partyGroupRole = ''
}

const handlePartyGroupChange = value => {
  form.partyGroupRole = value ? form.partyGroupRole || '成员' : ''
}

const handlePostChange = value => {
  if (form.supportId === value) {
    form.supportId = null
    form.supportLine = null
  }
  const post = postList.value.find(item => Number(item.id) === Number(value))
  form.line = !value || isPostLineNeutral(post)
    ? null
    : form.line || lineOptions.value[0]?.value || null
}

const handleSupportChange = value => {
  const post = postList.value.find(item => Number(item.id) === Number(value))
  form.supportLine = !value || isPostLineNeutral(post)
    ? null
    : form.supportLine || form.line || lineOptions.value[0]?.value || null
}

const confirmDelete = async rows => {
  const userIds = rows.map(row => Number(row.userId)).filter(Boolean)
  if (userIds.length === 0) {
    ElMessage.warning('请选择要删除的员工')
    return
  }
  if (userIds.includes(currentUserId.value)) {
    ElMessage.warning('不能删除当前登录账号')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${userIds.length} 名员工吗？删除后账号将停用并从用户列表移除，历史业务数据仍会保留。`,
      '删除员工',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    deleting.value = true
    const res = await deleteUsers(userIds)
    ElMessage.success(`已删除 ${res.data ?? userIds.length} 名员工`)
    ids.value = []
    userTableRef.value?.clearSelection()
    if (userList.value.length === userIds.length && queryParams.pageNum > 1) {
      queryParams.pageNum -= 1
    }
    await getList()
  } catch (error) {
    // 用户取消时无需提示，接口错误由请求层统一处理。
  } finally {
    deleting.value = false
  }
}

const handleDelete = () => {
  const rows = userList.value.filter(row => ids.value.includes(row.userId))
  confirmDelete(rows)
}

const handleDeleteRow = row => {
  confirmDelete([row])
}

const submitForm = async () => {
  if (!userFormRef.value) return

  const valid = await userFormRef.value.validate().catch(() => false)
  if (!valid) return

  if (!form.groupId && !form.classId) {
    ElMessage.warning('班组或管理组至少选择一个')
    return
  }
  if (form.sectionId && !form.postId) {
    ElMessage.warning('选择工段后请选择主岗位')
    return
  }
  if (form.postId && form.supportId === form.postId) {
    ElMessage.warning('主岗位和辅岗位不能相同')
    return
  }
  if (form.postId && !isPrimaryLineNeutral.value && !form.line) {
    ElMessage.warning('请选择主岗位线别')
    return
  }
  if (form.supportId && !isSupportLineNeutral.value && !form.supportLine) {
    ElMessage.warning('请选择辅岗位线别')
    return
  }
  if (form.partyGroupId && !form.partyId) {
    ElMessage.warning('请先选择党支部')
    return
  }

  const payload = {
    username: form.username.trim(),
    employeeId: form.employeeId.trim(),
    phone: form.phone.trim() || null,
    birthday: form.birthday || null,
    groupId: form.groupId || null,
    groupRole: form.groupId ? form.groupRole || '成员' : null,
    classId: form.classId || null,
    classRole: form.classId ? form.classRole || '成员' : null,
    sectionId: form.sectionId || null,
    partyId: form.partyId || null,
    partyRole: form.partyId ? form.partyRole || '成员' : null,
    partyGroupId: form.partyGroupId || null,
    partyGroupRole: form.partyGroupId ? form.partyGroupRole || '成员' : null,
    postId: form.postId || null,
    supportId: form.supportId || null,
    line: form.postId && !isPrimaryLineNeutral.value ? form.line : null,
    supportLine: form.supportId && !isSupportLineNeutral.value ? form.supportLine : null
  }
  if (isEdit.value) {
    payload.id = form.id
    if (form.password) payload.password = form.password
  } else {
    payload.password = form.password
  }

  dialog.loading = true
  try {
    if (isEdit.value) {
      await updateUser(payload)
      ElMessage.success('修改成功')
    } else {
      await addUser(payload)
      ElMessage.success('新增成功')
    }
    closeDialog()
    await getList()
  } catch (error) {
    // 统一请求层已显示后端返回的具体原因。
  } finally {
    dialog.loading = false
  }
}

const closeDialog = () => {
  dialog.visible = false
}

const handleDialogClosed = () => {
  userFormRef.value?.resetFields()
  Object.assign(form, emptyForm())
  dialog.type = 'add'
}

const disableFutureDate = date => date.getTime() > Date.now()

onMounted(() => {
  getList()
})
</script>

<style scoped>
.user-management {
  min-width: 0;
  padding: 16px;
}

.filter-container,
.operation-container,
.table-container {
  margin-bottom: 16px;
}

.operation-container {
  display: flex;
  gap: 10px;
}

.table-container {
  overflow: hidden;
  border-radius: 6px;
  background: #fff;
}

.cell-primary {
  overflow: hidden;
  color: #303133;
  line-height: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-secondary {
  overflow: hidden;
  color: #909399;
  font-size: 12px;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
}

.user-form :deep(.el-select),
.user-form :deep(.el-date-editor) {
  width: 100%;
}

.line-placeholder {
  color: #a8abb2;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

:deep(.user-dialog .el-dialog__body) {
  max-height: calc(100vh - 190px);
  overflow-y: auto;
}

:deep(.user-dialog .el-divider) {
  margin: 10px 0 20px;
}

:deep(.user-dialog .el-divider__text) {
  color: #303133;
  font-weight: 600;
}

:deep(.user-dialog .el-form-item) {
  margin-bottom: 20px;
}

@media (max-width: 767px) {
  .user-management {
    padding: 12px;
  }

  .filter-container :deep(.el-form-item),
  .filter-container :deep(.el-input) {
    width: 100% !important;
  }

  .operation-container {
    flex-wrap: wrap;
  }

  .pagination-container {
    justify-content: flex-start;
    overflow-x: auto;
  }

  :deep(.user-dialog .el-dialog__body) {
    padding: 16px 12px;
  }

  :deep(.user-dialog .el-form-item__label) {
    float: none;
    justify-content: flex-start;
    width: auto !important;
    padding: 0 0 6px;
  }

  :deep(.user-dialog .el-form-item__content) {
    margin-left: 0 !important;
  }
}
</style>
