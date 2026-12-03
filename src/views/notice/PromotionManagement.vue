<template>
  <div class="promotion-management">
    <el-card class="query-card" shadow="never">
      <el-form :inline="true" :model="query" class="query-form">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="搜索标题或摘要"
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="轮播状态">
          <el-select
            v-model="query.isBanner"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option label="已加入轮播" :value="1" />
            <el-option label="未加入轮播" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增宣传
        </el-button>
        <el-tooltip content="刷新">
          <el-button circle @click="fetchData">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </el-tooltip>
      </div>

      <el-table v-loading="loading" :data="rows" border>
        <el-table-column label="封面" width="112">
          <template #default="{ row }">
            <el-image
              v-if="row.coverImage"
              :src="row.coverImage"
              :preview-src-list="[row.coverImage]"
              fit="cover"
              class="cover-image"
              preview-teleported
            />
            <div v-else class="cover-empty">暂无封面</div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
        <el-table-column prop="text" label="摘要" min-width="260" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.text || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="首页轮播" width="120" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.isBanner"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="是"
              inactive-text="否"
              @change="handleBannerChange(row, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handlePreview(row)">
              <el-icon><View /></el-icon>
              预览
            </el-button>
            <el-button link type="success" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @size-change="handleSizeChange"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="min(1180px, 94vw)"
      class="promotion-editor-dialog"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <div class="editor-layout">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="editor-form">
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="form.title"
              maxlength="255"
              show-word-limit
              placeholder="请输入宣传标题"
            />
          </el-form-item>
          <el-form-item label="封面图片" prop="coverImage">
            <div class="cover-editor">
              <el-upload
                action="#"
                :show-file-list="false"
                :http-request="uploadCover"
                accept="image/*"
              >
                <img v-if="form.coverImage" :src="form.coverImage" class="cover-preview" />
                <div v-else class="cover-upload">
                  <el-icon><Plus /></el-icon>
                  <span>上传封面</span>
                </div>
              </el-upload>
              <el-button v-if="form.coverImage" link type="danger" @click="form.coverImage = ''">
                移除图片
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="摘要" prop="text">
            <el-input
              v-model="form.text"
              type="textarea"
              :rows="2"
              maxlength="500"
              show-word-limit
              placeholder="不填写时自动从正文提取"
            />
          </el-form-item>
          <el-form-item label="正文" prop="content" class="content-form-item">
            <div
              class="rich-editor-shell"
              v-loading="inlineUploading"
              @paste.capture="handleEditorPaste"
              @drop.prevent.capture="handleEditorDrop"
            >
              <QuillEditor
                :key="editorKey"
                ref="quillEditorRef"
                v-model:content="form.content"
                content-type="html"
                theme="snow"
                :options="editorOptions"
                @ready="handleEditorReady"
              />
            </div>
          </el-form-item>
        </el-form>

        <aside class="article-preview-panel">
          <div class="preview-panel-title">文章预览</div>
          <div class="phone-preview">
            <div class="phone-preview-scroll">
              <img
                v-if="form.coverImage"
                :src="form.coverImage"
                class="article-preview-cover"
              />
              <h1 class="article-preview-title">
                {{ form.title || '宣传标题' }}
              </h1>
              <div class="article-preview-meta">
                <span>制丝车间</span>
                <span>{{ currentDateText }}</span>
              </div>
              <div
                v-if="safePreviewHtml"
                class="article-preview-content"
                v-html="safePreviewHtml"
              ></div>
              <div v-else class="article-preview-empty">正文内容将在这里显示</div>
            </div>
          </div>
        </aside>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <div class="banner-setting">
            <span>首页轮播</span>
            <el-switch
              v-model="form.isBanner"
              active-text="加入轮播"
              inactive-text="仅文章展示"
            />
          </div>
          <div>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">
              保存文章
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="宣传预览" width="760px">
      <div v-if="preview" class="preview-dialog">
        <img v-if="preview.coverImage" :src="preview.coverImage" class="preview-cover" />
        <h2>{{ preview.title }}</h2>
        <div class="preview-content" v-html="preview.content"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import {
  Delete,
  Edit,
  Plus,
  Refresh,
  Search,
  View
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createPromotion,
  deletePromotion,
  getPromotionPage,
  updatePromotion,
  updatePromotionBanner
} from '@/api/notice/promotion'
import request from '@/utils/request'

const query = reactive({
  keyword: '',
  isBanner: '',
  pageNum: 1,
  pageSize: 10
})

const rows = ref([])
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const previewVisible = ref(false)
const preview = ref(null)
const formRef = ref()
const quillEditorRef = ref()
const submitting = ref(false)
const editorKey = ref(0)
const inlineUploading = ref(false)
let quillInstance = null

const defaultForm = () => ({
  id: null,
  title: '',
  text: '',
  content: '',
  coverImage: '',
  imageCount: 0,
  type: 'rich_text',
  isBanner: false
})

const form = reactive(defaultForm())
const dialogTitle = computed(() => form.id ? '编辑宣传' : '新增宣传')
const apiOrigin = new URL(
  import.meta.env.VITE_API_BASE_URL || window.location.origin,
  window.location.origin
).origin
const localAssetOrigins = new Set([window.location.origin, apiOrigin])
const currentDateText = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
})

const allowedPreviewTags = new Set([
  'A', 'BLOCKQUOTE', 'BR', 'EM', 'FIGCAPTION', 'FIGURE', 'H1', 'H2', 'H3',
  'IMG', 'LI', 'OL', 'P', 'S', 'SPAN', 'STRONG', 'U', 'UL'
])

const safePreviewHtml = computed(() => {
  if (!form.content) return ''
  const documentNode = new DOMParser().parseFromString(form.content, 'text/html')
  documentNode.querySelectorAll('script, style, iframe, object, embed').forEach(node => node.remove())
  Array.from(documentNode.body.querySelectorAll('*')).reverse().forEach((node) => {
    if (!allowedPreviewTags.has(node.tagName)) {
      node.replaceWith(...Array.from(node.childNodes))
      return
    }
    Array.from(node.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase()
      const keepClass = name === 'class' && Array.from(node.classList).every(c => c.startsWith('ql-'))
      if (!['href', 'src', 'alt', 'title'].includes(name) && !keepClass) {
        node.removeAttribute(attribute.name)
      }
    })
    if (node.tagName === 'A' && node.getAttribute('href')) {
      const href = node.getAttribute('href')
      if (!/^(https?:|mailto:)/i.test(href)) node.removeAttribute('href')
    }
    if (node.tagName === 'IMG') {
      const src = node.getAttribute('src')
      if (!isLocalImageUrl(src)) node.remove()
    }
  })
  return documentNode.body.innerHTML
})

const rules = {
  title: [
    { required: true, message: '请输入宣传标题', trigger: 'blur' },
    { max: 255, message: '标题不能超过255个字符', trigger: 'blur' }
  ],
  content: [
    { validator: validateContent, trigger: 'change' }
  ]
}

const toolbarOptions = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ align: [] }],
  ['blockquote', 'link', 'image'],
  ['clean']
]

const editorOptions = {
  placeholder: '请输入宣传正文，可插入段落和无水印正文图片...',
  modules: {
    toolbar: {
      container: toolbarOptions,
      handlers: {
        image: handleToolbarImage
      }
    }
  }
}

function validateContent(rule, value, callback) {
  if (htmlToText(value) || hasImages(value)) {
    if (findExternalImage(value)) {
      callback(new Error('正文图片请通过编辑器上传到本地服务器'))
      return
    }
    callback()
    return
  }
  callback(new Error('请输入宣传正文或插入图片'))
}

function htmlToText(html) {
  if (!html) return ''
  const documentNode = new DOMParser().parseFromString(html, 'text/html')
  return (documentNode.body.textContent || '').replace(/\s+/g, ' ').trim()
}

function hasImages(html) {
  if (!html) return false
  const documentNode = new DOMParser().parseFromString(html, 'text/html')
  return documentNode.body.querySelectorAll('img').length > 0
}

function countImages(html) {
  if (!html) return 0
  const documentNode = new DOMParser().parseFromString(html, 'text/html')
  return documentNode.body.querySelectorAll('img').length
}

function findExternalImage(html) {
  if (!html) return null
  const documentNode = new DOMParser().parseFromString(html, 'text/html')
  return Array.from(documentNode.body.querySelectorAll('img'))
    .map(image => image.getAttribute('src'))
    .find(src => !isLocalImageUrl(src)) || null
}

function isLocalImageUrl(src) {
  if (!src) return false
  if (/^\/uploads\//i.test(src)) return true
  try {
    const url = new URL(src, window.location.origin)
    if (!/^https?:$/.test(url.protocol)) return false
    if (localAssetOrigins.has(url.origin)) return true
    const host = url.hostname
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true
    if (/^10\./.test(host) || /^192\.168\./.test(host)) return true
    const match = host.match(/^172\.(\d+)\./)
    return Boolean(match && Number(match[1]) >= 16 && Number(match[1]) <= 31)
  } catch {
    return false
  }
}

function handleEditorReady(quill) {
  quillInstance = quill
}

function syncEditorContent() {
  if (!quillInstance) return
  form.content = quillInstance.root.innerHTML
  formRef.value?.validateField('content').catch(() => {})
}

function handleToolbarImage() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.multiple = true
  input.onchange = async () => {
    const files = Array.from(input.files || [])
    if (!files.length) return
    for (const file of files) {
      await insertUploadedImage(file)
    }
  }
  input.click()
}

async function insertUploadedImage(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning('正文图片不能超过10MB')
    return
  }
  if (!quillInstance) {
    ElMessage.warning('编辑器尚未就绪')
    return
  }
  inlineUploading.value = true
  try {
    const url = await uploadImageFile(file, 'promotion-inline')
    const range = quillInstance.getSelection(true) || { index: quillInstance.getLength() }
    quillInstance.insertEmbed(range.index, 'image', url, 'user')
    quillInstance.setSelection(range.index + 1, 0, 'silent')
    syncEditorContent()
    ElMessage.success('正文图片已插入')
  } catch {
    // 请求封装已展示错误信息
  } finally {
    inlineUploading.value = false
  }
}

async function handleEditorPaste(event) {
  const files = Array.from(event.clipboardData?.items || [])
    .filter(item => item.type.startsWith('image/'))
    .map(item => item.getAsFile())
    .filter(Boolean)
  if (!files.length) return
  event.preventDefault()
  event.stopPropagation()
  for (const file of files) {
    await insertUploadedImage(file)
  }
}

async function handleEditorDrop(event) {
  const files = Array.from(event.dataTransfer?.files || [])
    .filter(file => file.type.startsWith('image/'))
  if (!files.length) return
  for (const file of files) {
    await insertUploadedImage(file)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getPromotionPage({
      keyword: query.keyword.trim() || undefined,
      isBanner: query.isBanner === '' ? undefined : query.isBanner,
      pageNum: query.pageNum,
      pageSize: query.pageSize
    })
    rows.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch {
    rows.value = []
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
    keyword: '',
    isBanner: '',
    pageNum: 1,
    pageSize: 10
  })
  fetchData()
}

const handleSizeChange = (size) => {
  query.pageSize = size
  query.pageNum = 1
  fetchData()
}

const resetForm = () => {
  Object.assign(form, defaultForm())
  quillInstance = null
  formRef.value?.clearValidate()
}

const handleAdd = () => {
  resetForm()
  editorKey.value += 1
  dialogVisible.value = true
}

const handleEdit = (row) => {
  Object.assign(form, defaultForm(), {
    id: row.id,
    title: row.title,
    text: row.text || '',
    content: row.content || '',
    coverImage: row.coverImage || '',
    imageCount: row.imageCount || 0,
    type: row.type || 'rich_text',
    isBanner: row.isBanner === 1
  })
  quillInstance = null
  editorKey.value += 1
  dialogVisible.value = true
}

const handlePreview = (row) => {
  preview.value = row
  previewVisible.value = true
}

const handleDialogClosed = () => {
  resetForm()
}

const uploadCover = async ({ file, onSuccess, onError }) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning('封面图片不能超过10MB')
    return
  }
  try {
    form.coverImage = await uploadImageFile(file, 'promotion-cover')
    onSuccess?.(form.coverImage)
  } catch (error) {
    onError?.(error)
  }
}

async function uploadImageFile(file, bizType) {
  const data = new FormData()
  data.append('file', file)
  data.append('bizType', bizType)
  const result = await request({
    url: '/api/upload',
    method: 'post',
    data,
    timeout: 0
  })
  const url = result?.data?.url
  if (!url) throw new Error('上传接口未返回图片地址')
  return url
}

const handleSubmit = async () => {
  try {
    syncEditorContent()
    await formRef.value.validate()
    submitting.value = true
    const payload = {
      title: form.title.trim(),
      text: form.text.trim() || htmlToText(form.content).slice(0, 500),
      content: form.content,
      coverImage: form.coverImage,
      imageCount: countImages(form.content),
      type: form.type || 'rich_text',
      isBanner: form.isBanner
    }
    if (form.id) {
      await updatePromotion(form.id, payload)
    } else {
      await createPromotion(payload)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    if (error !== false) {
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

const handleBannerChange = async (row, value) => {
  const previous = value ? 0 : 1
  try {
    await updatePromotionBanner(row.id, Boolean(value))
    ElMessage.success(value ? '已加入轮播' : '已移出轮播')
  } catch {
    row.isBanner = previous
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定删除宣传“${row.title}”吗？`,
      '删除确认',
      { type: 'warning' }
    )
    await deletePromotion(row.id)
    ElMessage.success('删除成功')
    if (rows.value.length === 1 && query.pageNum > 1) {
      query.pageNum -= 1
    }
    fetchData()
  } catch {}
}

fetchData()
</script>

<style scoped>
.promotion-management {
  padding: 20px;
}

.query-card,
.table-card {
  margin-bottom: 16px;
  border-radius: 8px;
}

.query-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.cover-image,
.cover-empty {
  width: 76px;
  height: 48px;
  border-radius: 6px;
}

.cover-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #909399;
  font-size: 12px;
}

.cover-editor {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.cover-preview,
.cover-upload {
  width: 180px;
  height: 108px;
  border-radius: 8px;
}

.cover-preview {
  display: block;
  object-fit: cover;
}

.cover-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px dashed var(--el-border-color);
  color: #8c939d;
  font-size: 13px;
  cursor: pointer;
}

.cover-upload .el-icon {
  font-size: 28px;
}

.cover-upload:hover {
  border-color: var(--el-color-primary);
}

.editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 24px;
  align-items: start;
}

.editor-form {
  min-width: 0;
}

.content-form-item {
  margin-bottom: 0;
}

.rich-editor-shell {
  width: 100%;
  min-height: 470px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.rich-editor-shell :deep(.ql-toolbar.ql-snow) {
  border: none;
  border-bottom: 1px solid #ebeef5;
  padding: 10px 12px;
  background: #fafafa;
}

.rich-editor-shell :deep(.ql-container.ql-snow) {
  height: 410px;
  border: none;
  font-size: 16px;
}

.rich-editor-shell :deep(.ql-editor) {
  min-height: 410px;
  line-height: 1.8;
  color: #303133;
}

.rich-editor-shell :deep(.ql-editor img) {
  max-width: 100%;
  height: auto;
}

.article-preview-panel {
  position: sticky;
  top: 0;
}

.preview-panel-title {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.phone-preview {
  height: 640px;
  padding: 12px;
  border-radius: 28px;
  background: #1f2329;
  box-shadow: 0 16px 36px rgba(31, 35, 41, 0.18);
}

.phone-preview-scroll {
  height: 100%;
  padding: 20px 18px 28px;
  overflow-y: auto;
  border-radius: 18px;
  background: #fff;
}

.article-preview-cover {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: 6px;
}

.article-preview-title {
  margin: 18px 0 10px;
  font-size: 24px;
  line-height: 1.42;
  color: #1f2329;
  word-break: break-word;
}

.article-preview-meta {
  display: flex;
  gap: 14px;
  margin-bottom: 20px;
  font-size: 12px;
  color: #909399;
}

.article-preview-content,
.preview-content {
  color: #303133;
  font-size: 15px;
  line-height: 1.85;
  word-break: break-word;
}

.article-preview-content :deep(h1),
.preview-content :deep(h1),
.article-preview-content :deep(h2),
.preview-content :deep(h2),
.article-preview-content :deep(h3),
.preview-content :deep(h3) {
  margin: 22px 0 10px;
  line-height: 1.45;
  color: #1f2329;
}

.article-preview-content :deep(p),
.preview-content :deep(p) {
  margin: 0 0 14px;
}

.article-preview-content :deep(img),
.preview-content :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 14px auto;
  border-radius: 4px;
}

.article-preview-content :deep(blockquote),
.preview-content :deep(blockquote) {
  margin: 16px 0;
  padding: 10px 14px;
  border-left: 4px solid var(--el-color-primary);
  background: #f5f7fa;
  color: #606266;
}

.article-preview-content :deep(ul),
.preview-content :deep(ul),
.article-preview-content :deep(ol),
.preview-content :deep(ol) {
  margin: 12px 0;
  padding-left: 24px;
}

.article-preview-content :deep(a),
.preview-content :deep(a) {
  color: var(--el-color-primary);
}

.article-preview-content :deep(.ql-align-center),
.preview-content :deep(.ql-align-center) {
  text-align: center;
}

.article-preview-content :deep(.ql-align-right),
.preview-content :deep(.ql-align-right) {
  text-align: right;
}

.article-preview-content :deep(.ql-align-justify),
.preview-content :deep(.ql-align-justify) {
  text-align: justify;
}

.article-preview-empty {
  padding: 50px 0;
  text-align: center;
  color: #c0c4cc;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.banner-setting {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #606266;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.preview-dialog {
  max-height: 70vh;
  overflow-y: auto;
}

.preview-dialog h2 {
  margin: 20px 0 16px;
  font-size: 24px;
  color: #303133;
}

.preview-cover {
  width: 100%;
  max-height: 360px;
  object-fit: cover;
  border-radius: 8px;
}

.preview-content {
  color: #303133;
  line-height: 1.8;
  word-break: break-word;
}

@media (max-width: 960px) {
  .editor-layout {
    grid-template-columns: 1fr;
  }

  .article-preview-panel {
    position: static;
  }

  .phone-preview {
    height: 520px;
  }
}
</style>
