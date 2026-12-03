<template>
  <div class="upload-video-container">
    <el-upload
      ref="uploadRef"
      class="upload-video"
      list-type="text"
      :file-list="fileList"
      :limit="maxCount"
      :auto-upload="false"
      :on-preview="handlePreview"
      :on-remove="handleRemove"
      :before-upload="beforeUpload"
      :on-change="handleChange"
    >
      <el-button type="primary">
        <el-icon class="mr-1"><VideoPlay /></el-icon>
        选择视频
      </el-button>
      <template #tip>
        <div class="el-upload__tip">
          支持 mp4, avi, mov 格式，大小不超过 500MB
        </div>
      </template>
    </el-upload>

    <el-dialog v-model="previewVisible" title="视频预览" width="800px" append-to-body>
      <video v-if="previewUrl" :src="previewUrl" style="width:100%" controls autoplay />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay } from '@element-plus/icons-vue'
import request from '@/utils/request'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [] // 外部已存在的视频URL
  },
  maxCount: {
    type: Number,
    default: 1
  },
  uploadUrl: {
    type: String,
    default: '/api/upload' // 使用相对路径，由 request.js 处理 baseURL
  }
})

const emit = defineEmits(['update:modelValue'])

const fileList = ref([])
const uploadRef = ref()

// 监听 modelValue 变化，回显文件
watch(
  () => props.modelValue,
  (urls) => {
    // 只有当 fileList 为空或者与 modelValue 不一致时才更新，防止循环更新
    const currentUrls = fileList.value.map(f => f.url).filter(Boolean)
    const newUrls = urls || []
    
    // 简单判断是否需要更新
    if (JSON.stringify(currentUrls) !== JSON.stringify(newUrls)) {
      fileList.value = newUrls.map((url, index) => ({
        uid: Date.now() + index,
        name: url.split('/').pop() || 'video',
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
  // 如果是新选择的文件（没有url），也需要通知父组件，虽然还没有url
  // 这里主要为了让父组件知道有文件被选中了
}

const beforeUpload = (file) => {
  const isVideo = file.type.startsWith('video/')
  if (!isVideo) {
    ElMessage.warning('只能选择视频文件')
    return false
  }
  const isLt500M = file.size / 1024 / 1024 < 500
  if (!isLt500M) {
    ElMessage.warning('视频大小不能超过 500MB')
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

// 核心：上传所有待上传的文件
const uploadAll = async () => {
  const uploadedUrls = []
  
  for (const file of fileList.value) {
    // 1. 如果已经是网络地址，直接保留
    if (file.url && (file.url.startsWith('http') || file.url.startsWith('/'))) {
      uploadedUrls.push(file.url)
      continue
    }
    
    // 2. 如果是新文件，执行上传
    if (file.raw) {
      try {
        const formData = new FormData()
        formData.append('file', file.raw)
        
        // 使用 request.js 发送请求，自带 token 和 baseURL
        const res = await request({
          url: props.uploadUrl,
          method: 'post',
          data: formData,
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 0
        })
        
        // 假设后端返回结构 { code: 200, data: { url: '...' } }
        // request.js 拦截器已经处理了 code !== 200 的情况，并返回了 res.data 或 res
        // 这里根据实际后端返回调整，假设直接返回 data 部分包含 url
        const fileUrl = res.url || res.data?.url || res.fileName // 兼容常见返回格式
        
        if (!fileUrl) {
          throw new Error('上传接口未返回视频地址')
        }
        file.url = fileUrl
        uploadedUrls.push(fileUrl)
        
        file.status = 'success'
      } catch (error) {
        console.error('上传失败', error)
        file.status = 'fail'
        throw error
      }
    }
  }
  
  // 更新父组件
  emit('update:modelValue', uploadedUrls)
  return uploadedUrls
}

defineExpose({
  uploadAll,
  getFileCount: () => fileList.value.length
})
</script>

<style scoped>
.upload-video-container {
  width: 100%;
}
.upload-video {
  width: 100%;
}
</style>
