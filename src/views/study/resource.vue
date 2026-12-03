<template>
  <div class="study-content-container">
    <!-- 查询区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="query" class="flex flex-wrap items-center gap-4">
        <el-form-item label="分类" class="!mb-0 !mr-0">
          <el-select
            v-model="query.categoryId"
            placeholder="全部分类"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="类型" class="!mb-0 !mr-0">
          <el-select
            v-model="query.resourceType"
            placeholder="全部类型"
            clearable
            style="width: 160px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" class="!mb-0 !mr-0">
          <el-select
            v-model="query.status"
            placeholder="全部状态"
            clearable
            style="width: 140px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" class="!mb-0 !mr-0">
          <el-input
            v-model="query.title"
            placeholder="请输入标题关键词"
            clearable
            @keyup.enter="handleSearch"
            style="width: 200px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <div class="flex items-center gap-2">
          <el-button type="primary" @click="handleSearch">
            <el-icon class="mr-1"><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon class="mr-1"><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </el-form>
    </el-card>

    <!-- 操作区域 -->
    <el-card class="action-card" shadow="never">
      <div class="action-buttons">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增学习内容
        </el-button>
        <el-button :disabled="!selectedRows.length" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <div class="action-right">
          <el-tooltip content="刷新">
            <el-button circle @click="fetchData">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="列设置">
            <el-button circle @click="showColumnSettings = true">
              <el-icon><Setting /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="list"
        style="width: 100%"
        :stripe="true"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column v-if="selectedColumns.includes('coverUrl')" label="封面" width="100">
          <template #default="{ row }">
             <el-image 
               v-if="row.coverUrl" 
               :src="row.coverUrl" 
               :preview-src-list="[row.coverUrl]"
               fit="cover" 
               style="width: 60px; height: 40px; border-radius: 4px;" 
               preview-teleported
             />
             <div v-else class="no-image">无封面</div>
          </template>
        </el-table-column>

        <el-table-column v-if="selectedColumns.includes('title')" prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <div class="title-cell">
              <el-icon v-if="row.resourceType === 'VIDEO'" color="#F56C6C" class="file-icon">
                <VideoPlay />
              </el-icon>
              <el-icon v-else-if="row.resourceType === 'PDF'" color="#E6A23C" class="file-icon">
                <Document />
              </el-icon>
              <el-icon v-else-if="row.resourceType === 'TEXT'" color="#409EFF" class="file-icon">
                <Notebook />
              </el-icon>
              <span class="title-text">{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column v-if="selectedColumns.includes('categoryId')" prop="categoryId" label="分类" width="120">
          <template #default="{ row }">
            {{ getCategoryLabel(row.categoryId) }}
          </template>
        </el-table-column>

        <el-table-column v-if="selectedColumns.includes('resourceType')" prop="resourceType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getResourceTypeTag(row.resourceType)" effect="plain">
              {{ getResourceTypeLabel(row.resourceType) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column v-if="selectedColumns.includes('duration')" prop="duration" label="时长" width="110" sortable>
          <template #default="{ row }">
            <span v-if="row.duration">{{ row.duration }}分钟</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column v-if="selectedColumns.includes('createTime')" prop="createTime" label="创建时间" width="180" sortable />
        
        <el-table-column v-if="selectedColumns.includes('status')" prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              active-text="上架"
              inactive-text="下架"
              inline-prompt
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="success" link size="small" @click="handlePreview(row)">
              <el-icon><View /></el-icon>预览
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="标题" prop="title">
              <el-input
                v-model="form.title"
                placeholder="请输入学习内容标题"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="分类" prop="categoryId">
              <el-select
                v-model="form.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="类型" prop="resourceType">
              <el-radio-group v-model="form.resourceType">
                <el-radio label="VIDEO">
                  <el-icon><VideoPlay /></el-icon> 视频
                </el-radio>
                <el-radio label="PDF">
                  <el-icon><Document /></el-icon> PDF
                </el-radio>
                <el-radio label="TEXT">
                  <el-icon><Notebook /></el-icon> 图文
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="封面图片" prop="coverUrl">
               <el-upload
                class="avatar-uploader"
                action="#"
                :show-file-list="false"
                :http-request="customCoverUpload"
                accept="image/*"
              >
                <img v-if="form.coverUrl" :src="form.coverUrl" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="el-upload__tip">支持 jpg/png 格式，建议尺寸 16:9</div>
            </el-form-item>
          </el-col>

          <el-col :span="24" v-if="form.resourceType === 'VIDEO'">
            <el-form-item label="视频上传" prop="fileUrl">
              <UploadVideo
                ref="videoUploadRef"
                v-model="videoFileList"
                :max-count="1"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24" v-if="form.resourceType === 'PDF'">
              <el-form-item label="PDF上传" prop="fileUrl">
                <UploadPdf
                  ref="pdfUploadRef"
                  v-model="pdfFileList"
                  :max-count="1"
                />
              </el-form-item>
          </el-col>
          
          <el-col :span="24" v-if="form.resourceType === 'TEXT'">
             <el-form-item label="图文内容" prop="content">
                <el-input
                  v-model="form.content"
                  type="textarea"
                  :rows="12"
                  placeholder="请输入图文详情内容..."
                />
             </el-form-item>
          </el-col>

          <el-col :span="12" v-if="form.resourceType === 'VIDEO'">
            <el-form-item label="时长(分钟)" prop="duration">
              <el-input-number
                v-model="form.duration"
                :min="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="发布状态" prop="status">
              <el-switch
                v-model="form.status"
                :active-value="1"
                :inactive-value="0"
                active-text="立即发布"
                inactive-text="存为草稿"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            保存
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 列设置弹窗 -->
    <el-dialog v-model="showColumnSettings" title="列设置" width="500px">
      <el-checkbox-group v-model="selectedColumns">
        <el-row :gutter="20">
          <el-col :span="12" v-for="col in columnOptions" :key="col.value">
            <el-checkbox :label="col.value">{{ col.label }}</el-checkbox>
          </el-col>
        </el-row>
      </el-checkbox-group>
      <template #footer>
        <el-button @click="showColumnSettings = false">取消</el-button>
        <el-button type="primary" @click="saveColumnSettings">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import {
  Search,
  Refresh,
  Plus,
  Delete,
  Setting,
  VideoPlay,
  Document,
  Edit,
  View,
  Upload,
  Notebook
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getResourceList,
  getLearningCategories,
  addResource,
  updateResource,
  deleteResource,
  updateResourceStatus
} from '@/api/study/resource'
import UploadVideo from '@/components/UploadVideo/index.vue'
import UploadPdf from '@/components/UploadPdf/index.vue'
import request from '@/utils/request'

const categoryOptions = ref([])

const typeOptions = [
  { label: '视频', value: 'VIDEO' },
  { label: 'PDF文档', value: 'PDF' },
  { label: '图文', value: 'TEXT' }
]

const statusOptions = [
  { label: '已上架', value: 1 },
  { label: '已下架', value: 0 }
]

const getCategoryLabel = (val) => {
  const item = categoryOptions.value.find(opt => opt.value === val)
  return item ? item.label : val
}

const loadCategoryOptions = async () => {
  try {
    const res = await getLearningCategories()
    categoryOptions.value = (res.data || []).map(item => ({
      label: item.categoryName,
      value: item.id
    }))
  } catch (error) {
    categoryOptions.value = []
  }
}

const getResourceTypeLabel = (val) => {
  const item = typeOptions.find(opt => opt.value === val)
  return item ? item.label : val
}

const getResourceTypeTag = (val) => {
  const map = {
    'VIDEO': 'danger',
    'PDF': 'warning',
    'TEXT': 'primary'
  }
  return map[val] || 'info'
}

// 查询条件
const query = reactive({
  categoryId: '',
  resourceType: '',
  title: '',
  status: '',
  pageNum: 1,
  pageSize: 10
})

// 数据列表
const list = ref([])
const total = ref(0)
const loading = ref(false)
const selectedRows = ref([])

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref()
const uploadRef = ref()
const submitting = ref(false)

// 表单数据
const form = reactive({
  id: '',
  title: '',
  categoryId: '',
  resourceType: 'VIDEO',
  coverUrl: '',
  content: '',
  fileUrl: '',
  duration: 0,
  status: 1
})

// 文件上传相关
const fileList = ref([])
const videoFileList = ref([])
const videoUploadRef = ref(null)
const pdfFileList = ref([])
const pdfUploadRef = ref(null)

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  resourceType: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  fileUrl: [
    { 
      required: true, 
      message: '请上传文件', 
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (form.resourceType === 'VIDEO') {
          const count = videoUploadRef.value?.getFileCount?.() || 0
          if (count === 0) {
            callback(new Error('请上传视频'))
          } else {
            callback()
          }
        } else if (form.resourceType === 'PDF') {
          const count = pdfUploadRef.value?.getFileCount?.() || 0
          if (count === 0) {
            callback(new Error('请上传PDF文件'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      }
    }
  ],
  content: [
    {
      required: true,
      message: '请输入内容',
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (form.resourceType === 'TEXT' && !value) {
          callback(new Error('请输入内容'))
        } else {
          callback()
        }
      }
    }
  ]
}



// 监听视频文件变化，自动同步form.fileUrl，保证校验通过
watch(videoFileList, (val) => {
  if (form.resourceType === 'VIDEO') {
    form.fileUrl = val && val.length > 0 ? val[0] : ''
  }
})

// 监听PDF文件变化，自动同步form.fileUrl，保证校验通过
watch(pdfFileList, (val) => {
  if (form.resourceType === 'PDF') {
    form.fileUrl = val && val.length > 0 ? val[0] : ''
  }
})

const fileName = computed(() => {
  if (form.fileUrl) {
    return form.fileUrl.split('/').pop()
  }
  return ''
})

// 列设置
const showColumnSettings = ref(false)
const columnOptions = [
  { label: '标题', value: 'title' },
  { label: '分类', value: 'categoryId' },
  { label: '封面', value: 'coverUrl' },
  { label: '类型', value: 'resourceType' },
  { label: '时长', value: 'duration' },
  { label: '创建时间', value: 'createTime' },
  { label: '状态', value: 'status' }
]
const selectedColumns = ref(columnOptions.map(col => col.value))

// 方法
const fetchData = async () => {
  loading.value = true
  try {
    const res = await getResourceList({
      categoryId: query.categoryId === '' ? undefined : query.categoryId,
      resourceType: query.resourceType || undefined,
      title: query.title || undefined,
      status: query.status === '' ? undefined : query.status,
      pageNum: query.pageNum,
      pageSize: query.pageSize
    })
    list.value = res.data.list || []
    total.value = res.data.total || 0
  } catch (error) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  query.pageNum = 1
  fetchData()
}

const handleReset = () => {
  Object.assign(query, {
    categoryId: '',
    resourceType: '',
    title: '',
    status: '',
    pageNum: 1,
    pageSize: 10
  })
  fetchData()
}

const handleAdd = () => {
  dialogTitle.value = '新增学习内容'
  Object.assign(form, {
    id: '',
    title: '',
    categoryId: '',
    resourceType: 'VIDEO',
    coverUrl: '',
    content: '',
    fileUrl: '',
    duration: 0,
    status: 1
  })
  fileList.value = []
  videoFileList.value = []
  pdfFileList.value = []
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑学习内容'
  Object.assign(form, { ...row })
  if (row.fileUrl && row.resourceType === 'VIDEO') {
    fileList.value = [{ name: row.fileUrl.split('/').pop(), url: row.fileUrl }]
    videoFileList.value = [row.fileUrl]
  } else if (row.fileUrl && row.resourceType === 'PDF') {
    fileList.value = [{ name: row.fileUrl.split('/').pop(), url: row.fileUrl }]
    pdfFileList.value = [row.fileUrl]
  } else {
    fileList.value = []
    videoFileList.value = []
    pdfFileList.value = []
  }
  dialogVisible.value = true
}

const handleSelectionChange = (rows) => {
  selectedRows.value = rows
}

const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedRows.value.length} 条记录吗？`,
      '提示',
      { type: 'warning' }
    )
    const ids = selectedRows.value.map(row => row.id)
    await Promise.all(ids.map(id => deleteResource(id)))
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

const handleStatusChange = async (row) => {
  try {
    await updateResourceStatus(row.id, row.status)
    ElMessage.success('操作成功')
  } catch {
    row.status = row.status === 1 ? 0 : 1
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该学习内容吗？', '提示', { type: 'warning' })
    await deleteResource(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

const handleSizeChange = (val) => {
  query.pageSize = val
  query.pageNum = 1
  fetchData()
}

const handleCurrentChange = (val) => {
  query.pageNum = val
  fetchData()
}

const customCoverUpload = async (options) => {
  const { file, onSuccess, onError } = options

  if (!file.type.startsWith('image/')) {
    ElMessage.warning('封面只能上传图片')
    return
  }
  if (file.size / 1024 / 1024 > 5) {
    ElMessage.warning('封面图片不能超过5MB')
    return
  }

  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('bizType', 'learning-cover')

    const result = await request({
      url: '/api/upload',
      method: 'post',
      data: formData,
      timeout: 0
    })
    const coverUrl = result?.data?.url || result?.url
    if (!coverUrl) {
      throw new Error('上传接口未返回封面地址')
    }

    form.coverUrl = coverUrl
    onSuccess?.(result)
    ElMessage.success('封面上传成功')
  } catch (err) {
    onError?.(err)
    ElMessage.error('上传失败')
  }
}
const handlePreview = (row) => {
  // 简单预览
  if (row.fileUrl) window.open(row.fileUrl, '_blank')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true

    // 处理视频上传
    if (form.resourceType === 'VIDEO' && videoUploadRef.value) {
      try {
        const urls = await videoUploadRef.value.uploadAll()
        if (urls && urls.length > 0) {
          form.fileUrl = urls[0]
        }
      } catch (err) {
        ElMessage.error('视频上传失败')
        submitting.value = false
        return
      }
    }

    // 处理PDF上传
    if (form.resourceType === 'PDF' && pdfUploadRef.value) {
      try {
        const urls = await pdfUploadRef.value.uploadAll()
        if (urls && urls.length > 0) {
          form.fileUrl = urls[0]
        }
      } catch (err) {
        ElMessage.error('PDF上传失败')
        submitting.value = false
        return
      }
    }

    const data = { ...form }
    if (data.resourceType === 'TEXT') {
      data.fileUrl = ''
      data.duration = 0
    } else {
      data.content = ''
    }
    if (form.id) {
      await updateResource(data)
    } else {
      await addResource(data)
    }
    
    ElMessage.success(dialogTitle.value === '新增学习内容' ? '新增成功' : '保存成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error(error)
  } finally {
    submitting.value = false
  }
}

const handleDialogClosed = () => {
  formRef.value?.resetFields()
  fileList.value = []
}

const saveColumnSettings = () => {
  ElMessage.success('列设置已保存')
  showColumnSettings.value = false
}

// Initialize
loadCategoryOptions()
fetchData()
</script>

<style scoped>
.study-content-container {
  padding: 20px;
}

.search-card,
.action-card,
.table-card {
  margin-bottom: 16px;
  border-radius: 8px;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.action-right {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  flex-shrink: 0;
  font-size: 18px;
}

.title-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.upload-demo {
  width: 100%;
}

.el-upload__tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}

.file-preview {
  margin-top: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-name {
  flex: 1;
  font-size: 13px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-image {
  width: 60px;
  height: 40px;
  background: #f5f7fa;
  color: #909399;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

/* Avatar Uploader */
.avatar-uploader .avatar {
  width: 178px;
  height: 100px; /* 16:9 approx */
  display: block;
  object-fit: cover;
  border-radius: 6px;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 100px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
