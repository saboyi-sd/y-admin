<template>
  <div class="upload-pdf-container">
    <el-upload
      ref="uploadRef"
      class="upload-pdf"
      list-type="text"
      :file-list="fileList"
      :limit="maxCount"
      :auto-upload="false"
      :on-remove="handleRemove"
      :before-upload="beforeUpload"
      :on-change="handleChange"
    >
      <el-button type="primary">
        <el-icon class="mr-1"><Document /></el-icon>
        选择PDF
      </el-button>
      <template #tip>
        <div class="el-upload__tip">
          仅支持 PDF 文件，大小不超过 50MB
        </div>
      </template>
    </el-upload>
    <el-dialog v-model="previewVisible" title="PDF预览" width="80%" append-to-body>
      <div v-if="previewUrl" style="width:100%;height:80vh;">
        <object :data="previewUrl" type="application/pdf" width="100%" height="100%">
          <iframe :src="previewUrl + '#toolbar=0'" width="100%" height="100%" style="border:none;">
            <p>无法预览PDF文件，请下载后使用本地PDF阅读器打开。</p>
          </iframe>
        </object>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Document } from '@element-plus/icons-vue'
import request from '@/utils/request'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  maxCount: {
    type: Number,
    default: 1
  },
  uploadUrl: {
    type: String,
    default: '/api/upload'
  }
})

const emit = defineEmits(['update:modelValue'])

const fileList = ref([])
const uploadRef = ref()

watch(
  () => props.modelValue,
  (urls) => {
    const currentUrls = fileList.value.map(f => f.url).filter(Boolean)
    const newUrls = urls || []
    if (JSON.stringify(currentUrls) !== JSON.stringify(newUrls)) {
      fileList.value = newUrls.map((url, index) => ({
        uid: Date.now() + index,
        name: url.split('/').pop() || 'pdf',
        url,
        status: 'success'
      }))
    }
  },
  { immediate: true, deep: true }
)

const handleChange = (file, files) => {
  if (file.raw && !beforeUpload(file.raw)) {
    fileList.value = files.filter(item => item.uid !== file.uid)
    return
  }
  fileList.value = files
}

const beforeUpload = (file) => {
  const isPdf = file.type === 'application/pdf'
  if (!isPdf) {
    ElMessage.warning('只能选择 PDF 文件')
    return false
  }
  const isLt50M = file.size / 1024 / 1024 < 50
  if (!isLt50M) {
    ElMessage.warning('PDF 大小不能超过 50MB')
    return false
  }
  return true
}

const handleRemove = (file, files) => {
  fileList.value = files
  const validUrls = files
    .filter(f => f.url && !f.url.startsWith('blob:'))
    .map(f => f.url)
  emit('update:modelValue', validUrls)
}

const previewVisible = ref(false)
const previewUrl = ref('')

const handlePreview = (file) => {
  previewUrl.value = file.url || URL.createObjectURL(file.raw)
  previewVisible.value = true
}

const uploadAll = async () => {
  const uploadedUrls = []
  for (const file of fileList.value) {
    if (file.url && (file.url.startsWith('http') || file.url.startsWith('/'))) {
      uploadedUrls.push(file.url)
      continue
    }
    if (file.raw) {
      try {
        const formData = new FormData()
        formData.append('file', file.raw)
        const res = await request({
          url: props.uploadUrl,
          method: 'post',
          data: formData,
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 0
        })
        const fileUrl = res.url || res.data?.url || res.fileName
        if (!fileUrl) {
          throw new Error('上传接口未返回PDF地址')
        }
        file.url = fileUrl
        uploadedUrls.push(fileUrl)
        file.status = 'success'
      } catch (error) {
        file.status = 'fail'
        throw error
      }
    }
  }
  emit('update:modelValue', uploadedUrls)
  return uploadedUrls
}

defineExpose({
  uploadAll,
  getFileCount: () => fileList.value.length
})
</script>

<style scoped>
.upload-pdf-container {
  width: 100%;
}
.upload-pdf {
  width: 100%;
}
</style>
