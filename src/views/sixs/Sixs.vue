<template>
    <div class="sixs-module">
      <!-- 模块标题和操作栏 -->
      <div class="module-header">
        <h2 class="module-title">6S现场管理</h2>
        <div class="module-actions">
          <el-button type="primary" @click="showAddTaskDialog">
            <el-icon><Plus /></el-icon>
            新增任务
          </el-button>
          <el-button @click="exportData">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
          <el-button type="warning" @click="importDialogVisible = true">
            <el-icon><Upload /></el-icon>
            导入Excel
          </el-button>
              <!-- 导入Excel弹窗 -->
              <el-dialog v-model="importDialogVisible" title="导入6S任务Excel" width="400px">
                <el-upload
                  class="upload-demo"
                  drag
                  :show-file-list="true"
                  :before-upload="beforeUpload"
                  :on-change="handleFileChange"
                  :auto-upload="false"
                >
                  <i class="el-icon-upload"></i>
                  <div class="el-upload__text">将文件拖到此处，或点击上传</div>
                  <div class="el-upload__tip" style="color:#909399">仅支持 .xlsx/.xls 文件</div>
                </el-upload>
                <el-checkbox v-model="clearAll">清空全部后导入</el-checkbox>
                <template #footer>
                  <el-button @click="importDialogVisible = false">取消</el-button>
                  <el-button type="primary" :disabled="!importFile" @click="handleImport">导入</el-button>
                </template>
              </el-dialog>
        </div>
      </div>
  
      <!-- 筛选条件 -->
      <div class="filter-container">
        <el-form :inline="true" :model="filter">
          <el-form-item label="分组">
            <el-select
              class="filter-select"
              v-model="filter.groupName"
              placeholder="全部分组"
              clearable
              filterable
              :filter-method="filterGroup"
            >
              <el-option
                v-for="group in filteredGroups"
                :key="group.id"
                :label="group.name"
                :value="group.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="班次">
            <el-select class="filter-select" v-model="filter.shift" placeholder="全部班次" clearable filterable>
              <el-option
                v-for="shift in shifts"
                :key="shift.id"
                :label="shift.name"
                :value="shift.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="星期">
            <el-select class="filter-select" v-model="filter.weekday" placeholder="全部星期" clearable>
              <el-option
                v-for="day in weekdays"
                :key="day.value"
                :label="day.label"
                  :value="day.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetFilter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
  
      <!-- 任务表格 -->
      <div class="table-container">
        <el-table
          :data="tasks"
          stripe
          v-loading="loading"
          style="width: 100%"
        >
          <el-table-column label="所属分组" min-width="120">
            <template #default="{ row }">
              {{ row.groupName }}
            </template>
          </el-table-column>
          <el-table-column label="班次" min-width="100">
            <template #default="{ row }">
              {{ row.shift }}
            </template>
          </el-table-column>
          <el-table-column label="星期" min-width="100">
            <template #default="{ row }">
              {{ getWeekdayLabel(row.weekday) }}
            </template>
          </el-table-column>
          <el-table-column prop="templateName" label="任务名称" min-width="150" />
          <el-table-column prop="taskContent" label="任务内容" min-width="150" show-overflow-tooltip />
          <el-table-column label="状态" min-width="50">
            <template #default="{ row }">
              <el-tag :type="row.isActive ? 'success' : 'danger'">
                {{ row.isActive ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" @click="editTask(row)" aria-label="编辑任务">
                <el-icon><Edit /></el-icon>
                <span style="margin-left:6px">编辑</span>
              </el-button>

              <el-button size="small" type="danger" @click="deleteTask(row.id)" aria-label="删除任务" style="margin-left:8px">
                <el-icon><Delete /></el-icon>
                <span style="margin-left:6px">删除</span>
              </el-button>

              <el-button
                size="small"
                :type="row.isActive ? 'warning' : 'success'"
                @click="toggleTaskStatus(row)"
                aria-label="切换任务状态"
                style="margin-left:8px"
              >
                <el-icon v-if="row.isActive"><CircleClose /></el-icon>
                <el-icon v-else><CircleCheck /></el-icon>
                <span style="margin-left:6px">{{ row.isActive ? '停用' : '启用' }}</span>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
  
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadTasks"
          @current-change="loadTasks"
        />
      </div>
  
      <!-- 添加/编辑任务对话框 -->
      <el-dialog
        v-model="taskDialogVisible"
        :title="isEditing ? '编辑6S任务' : '新增6S任务'"
        width="600px"
      >
        <el-form 
          :model="taskForm" 
          :rules="taskRules" 
          ref="taskFormRef"
          label-width="100px"
        >
          
          
          <el-form-item label="所属分组" prop="groupId">
            <el-select
              v-model="taskForm.groupId"
              placeholder="请选择分组"
              clearable
              filterable
              :filter-method="filterGroup"
            >
                <el-option
                  v-for="group in filteredGroups"
                  :key="group.id"
                  :label="group.name"
                  :value="group.name"
                />
            </el-select>
          </el-form-item>
          
          <el-form-item label="班次" prop="shiftId">
            <el-select v-model="taskForm.shiftId" placeholder="请选择班次">
              <el-option
                v-for="shift in shifts"
                :key="shift.id"
                :label="shift.name"
                :value="shift.name"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="执行日期" prop="weekday">
            <el-select v-model="taskForm.weekday" placeholder="请选择星期">
              <el-option
                v-for="day in weekdays"
                :key="day.value"
                :label="day.label"
                :value="day.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="任务名称" prop="name">
            <el-input v-model="taskForm.name" placeholder="请输入任务名称" />
          </el-form-item>
          
          <el-form-item label="任务内容" prop="content">
            <el-input
              v-model="taskForm.content"
              type="textarea"
              :rows="3"
              placeholder="请输入任务内容"
            />
          </el-form-item>
          
          <el-form-item label="执行标准">
            <el-input
              v-model="taskForm.standard"
              type="textarea"
              :rows="2"
              placeholder="请输入执行标准（可选）"
            />
          </el-form-item>
          
          <el-form-item label="图片要求">
            <el-input-number
              v-model="taskForm.requiredImages"
              :min="1"
              :max="5"
              controls-position="right"
            />
            <span class="tip-text">张</span>
          </el-form-item>
          
          <el-form-item label="状态">
            <el-switch
              v-model="taskForm.isActive"
              active-text="启用"
              inactive-text="停用"
            />
          </el-form-item>
        </el-form>
        
        <template #footer>
          <el-button @click="taskDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTask" :loading="saving">保存</el-button>
        </template>
      </el-dialog>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted, computed } from 'vue'

  import { ElMessage, ElMessageBox } from 'element-plus'
  import { importSixsExcel,saveSixsTask, updateSixsTask, querySixsTasks, deleteSixsTask, exportSixsExcel } from '@/api/sixs/sixs'
  import { Plus, Download, Edit, Delete, CircleClose, CircleCheck } from '@element-plus/icons-vue'
  // 导入相关
  const importDialogVisible = ref(false)
  const importFile = ref(null)
  const clearAll = ref(true)

  function beforeUpload(file) {
    const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.type === 'application/vnd.ms-excel'
    if (!isExcel) {
      ElMessage.error('只能上传Excel文件')
    }
    return isExcel
  }

  function handleFileChange(file) {
    importFile.value = file.raw
  }

  async function handleImport() {
    if (!importFile.value) return
    try {
      const res = await importSixsExcel(importFile.value, clearAll.value)
      const data = res.data
      let msg = data.message || '导入完成'
      if (data.successCount !== undefined && data.failCount !== undefined) {
        msg += `，成功：${data.successCount}条，失败：${data.failCount}条`
      }
      ElMessage.success(msg)
      importDialogVisible.value = false
      loadTasks()
    } catch (error) {
      ElMessage.error(error?.message || '导入失败')
    }
  }
  
  // 数据状态
  const loading = ref(false)
  const saving = ref(false)
  const taskDialogVisible = ref(false)
  const isEditing = ref(false)
  const taskFormRef = ref()
  
  // 筛选条件（把原先的 status 替换成 weekday）
  const filter = reactive({
    groupName: '',
    shift: '',
    weekday: ''
  })
  
  // 分页
  const pagination = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0
  })
  
  // 用于下拉实时显示的列表（支持本地搜索/远程搜索）
  
  const shifts = ref([
    { id: 1, name: '白班', startTime: '07:50', endTime: '16:20', isActive: true },
    { id: 2, name: '中班', startTime: '16:20', endTime: '01:5 0', isActive: true }
  ])
  
  const weekdays = ref([
    { value: 1, label: '星期一' },
    { value: 2, label: '星期二' },
    { value: 3, label: '星期三' },
    { value: 4, label: '星期四' },
    { value: 5, label: '星期五' },
    { value: 6, label: '星期六' },
    { value: 7, label: '星期日' }
  ])
  
  const tasks = ref([])
  
  // 表单数据
  const taskForm = reactive({
    id: null,
    name: '',
    groupId: '',
    shiftId: '',
    weekday: '',
    content: '',
    standard: '',
    requiredImages: 1,
    isActive: true
  })
  
  // 表单验证规则
  const taskRules = {
    name: [
      { required: true, message: '请输入任务名称', trigger: 'blur' }
    ],
    groupId: [
      { required: true, message: '请选择所属分组', trigger: 'change' }
    ],
    shiftId: [
      { required: true, message: '请选择班次', trigger: 'change' }
    ],
    weekday: [
      { required: true, message: '请选择执行日期', trigger: 'change' }
    ],
    content: [
      { required: true, message: '请输入任务内容', trigger: 'blur' }
    ]
  }
  
  
  const getWeekdayLabel = computed(() => (weekday) => {
    const day = weekdays.value.find(d => d.value === weekday)
    return day ? day.label : '-'
  })

  // 过滤函数：el-select 本地 filter-method 兼容实现（向后兼容）
  const filterGroup = (query, option) => {
    // 如果 option 包含 label（组件内部结构），使用它
    const label = option && (option.label || option.props?.label || (option.children && option.children[0] && option.children[0].text))
    if (label !== undefined) {
      if (!query) return true
      return String(label).toLowerCase().includes(String(query).trim().toLowerCase())
    }

    // 否则把 query 用于更新 filteredGroups（remote-style）并返回 true 让组件自行显示
    if (!query) {
      filteredGroups.value = [...groups.value]
      return true
    }

    const q = String(query).trim().toLowerCase()
    filteredGroups.value = groups.value.filter(g => g.name.toLowerCase().includes(q) || String(g.id).includes(q))
    return true
  }

  // remote-style 过滤（Element Plus remote-method）——当数据量大时可以直接适配后端接口
  const remoteFilterGroup = (query) => {
    if (!query) {
      filteredGroups.value = [...groups.value]
      return
    }
    const q = String(query).trim().toLowerCase()
    filteredGroups.value = groups.value.filter(g => g.name.toLowerCase().includes(q) || String(g.id).includes(q))
  }
  
  // 方法
  const loadTasks = async () => {
    loading.value = true
    try {
      // 调用后端查询接口（SixsReqDTO），兼容分页与筛选
      const params = {
        pageNum: pagination.currentPage,
        pageSize: pagination.pageSize
      }
      if (filter.groupName) {
        params.groupName = filter.groupName
      }
      if (filter.shift) {
        params.shift = filter.shift
      }

      if (filter.weekday) {
        params.weekday = filter.weekday
      }
      
      const res = await querySixsTasks(params)
      console.log('res:', res)
      
      tasks.value = res.data.list
      pagination.total = res.data.total

    } catch (error) {
      ElMessage.error('加载任务列表失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }
  
  const resetFilter = () => {
    filter.groupName = ''
    filter.shift = ''
    filter.weekday = ''
    pagination.currentPage = 1
    loadTasks()
  }

  const handleQuery = () => {
    pagination.currentPage = 1
    loadTasks()
  }
  
  const showAddTaskDialog = () => {
    isEditing.value = false
    resetTaskForm()
    taskDialogVisible.value = true
  }
  
  const editTask = (task) => {
    isEditing.value = true
    // backend may return fields as { templateName, groupName, shift, taskContent, taskStandard }
    Object.assign(taskForm, {
      id: task.id,
      name: task.templateName || task.name || '',
      // dialog currently binds group select to name (string)
      groupId: task.groupName || task.groupId || '',
      // dialog shift select also uses name strings
      shiftId: task.shift || task.shiftId || '',
      weekday: task.weekday,
      content: task.taskContent || task.content || '',
      standard: task.taskStandard || task.standard || '',
      requiredImages: task.requiredImages || 1,
      isActive: task.isActive
    })
    taskDialogVisible.value = true
  }
  
  const resetTaskForm = () => {
    Object.assign(taskForm, {
      id: null,
      name: '',
      groupId: '',
      shiftId: '',
      weekday: '',
      content: '',
      standard: '',
      requiredImages: 1,
      isActive: true
    })
    
    if (taskFormRef.value) {
      taskFormRef.value.clearValidate()
    }
  }
  
  const saveTask = async () => {
    if (!taskFormRef.value) return

    try {
      await taskFormRef.value.validate()
      saving.value = true

      // 构建后端实体对应的 payload
      // use taskForm.groupId/shiftId as fallback for either name or id
      const groupName = taskForm.groupId
        ? (typeof taskForm.groupId === 'string' ? taskForm.groupId : (groups.value.find(g => g.id === taskForm.groupId) || {}).name || '')
        : ''
      const shiftName = taskForm.shiftId
        ? (typeof taskForm.shiftId === 'string' ? taskForm.shiftId : (shifts.value.find(s => s.id === taskForm.shiftId) || {}).name || '')
        : ''

      const payload = {
        id: taskForm.id,
        templateName: taskForm.name,
        groupName,
        shift: shiftName,
        weekday: taskForm.weekday,
        taskContent: taskForm.content,
        taskStandard: taskForm.standard,
        requiredImages: taskForm.requiredImages,
        isActive: taskForm.isActive
      }

      console.log('payload:', payload)
      //调用后端接口保存或更新
      if (isEditing.value && taskForm.id) {
        await updateSixsTask(payload)
        ElMessage.success('任务更新成功')
      } else {
        await saveSixsTask(payload)
        ElMessage.success('任务添加成功')
      }

      taskDialogVisible.value = false
      // 保存后刷新列表
      loadTasks()
    } catch (error) {
      // 请求或验证失败
      console.error('保存任务失败:', error)
      ElMessage.error(error?.message || '保存任务失败')
    } finally {
      saving.value = false
    }
  }
  
  const deleteTask = async (taskId) => {
    try {
      await ElMessageBox.confirm(
        '确定要删除这个任务吗？删除后不可恢复。',
        '删除确认',
        {
          confirmButtonText: '确定删除',
          cancelButtonText: '取消',
          type: 'warning',
        }
      )

      loading.value = true
      await deleteSixsTask(taskId)
      ElMessage.success('任务删除成功')
      // 刷新列表
      loadTasks()
    } catch (error) {
      // 如果是用户取消确认，MessageBox 会抛出，或者后端发生错误
      if (error && error !== 'cancel') {
        console.error('删除任务失败:', error)
        ElMessage.error(error?.message || '删除任务失败')
      }
    } finally {
      loading.value = false
    }
  }
  
  const toggleTaskStatus = async (task) => {
    try {
      const newStatus = !task.isActive
      const action = newStatus ? '启用' : '停用'

      await ElMessageBox.confirm(
        `确定要${action}这个任务吗？`,
        `${action}确认`,
        {
          confirmButtonText: `确定${action}`,
          cancelButtonText: '取消',
          type: newStatus ? 'success' : 'warning',
        }
      )

      loading.value = true
      // 构造完整实体对象（SixsTaskTemplate）以匹配后端 updateTemplate(@RequestBody SixsTaskTemplate template)
      const payload = {
        id: task.id,
        templateName: task.templateName || task.name || '',
        groupName: task.groupName || '',
        shift: task.shift || '',
        weekday: task.weekday,
        taskContent: task.taskContent || task.content || '',
        taskStandard: task.taskStandard || task.standard || '',
        requiredImages: task.requiredImages || 1,
        isActive: newStatus
      }

      // 发起后端更新请求，传入完整实体
      await updateSixsTask(payload)

      // 更新本地状态
      task.isActive = newStatus
      ElMessage.success(`任务${action}成功`)
    } catch (error) {
      // 用户取消操作或后端错误
      if (error && error !== 'cancel') {
        console.error('切换任务状态失败:', error)
        ElMessage.error(error?.message || '切换任务状态失败')
      }
    } finally {
      loading.value = false
    }
  }
  
const exportData = async () => {
  try {
    const res = await exportSixsExcel()
    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '6S任务数据.xlsx'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  } catch (error) {
    // 错误处理
  }
}
  
  // 生命周期
  onMounted(() => {
    loadTasks()
  })
  </script>
  
  <style scoped>
  .sixs-module {
    padding: 20px;
    background-color: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .module-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #e8e8e8;
  }
  
  .module-title {
    margin: 0;
    color: #303133;
    font-size: 18px;
    font-weight: 500;
  }
  
  .filter-container {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f8f9fa;
    border-radius: 10px;
  }

  /* 让筛选区的下拉框更宽，避免内容显示不全；且在窄屏下变为自适应 */
  .filter-select {
    min-width: 180px;
    width: 220px;
    max-width: 36vw; /* 视口宽度单位，保证响应式 */
  }

  /* 处理 element-plus 生成的内层结构（兼容 scoped） */
  .filter-container ::v-deep .el-select {
    min-width: 180px;
  }
  
  .table-container {
    margin-bottom: 20px;
  }
  
  .pagination-container {
    display: flex;
    justify-content: flex-end;
  }
  
  .tip-text {
    margin-left: 8px;
    color: #909399;
    font-size: 14px;
  }
  </style>