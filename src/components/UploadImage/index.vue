<template>
  <el-upload
    ref="uploadRef"
    class="upload-image"
    list-type="picture-card"
    :file-list="fileList"
    :limit="maxCount"
    :auto-upload="false"
    :on-preview="handlePreview"
    :on-remove="handleRemove"
    :before-upload="beforeUpload"
    :on-change="handleChange"
  >
    <el-icon><Plus /></el-icon>
  </el-upload>

  <el-dialog v-model="previewVisible" width="60%">
    <img :src="previewUrl" style="width:100%" />
  </el-dialog>
</template>

<script setup>

import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const BASE_URL = '/api'
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [] // 外部已存在的图片URL
  },
  maxCount: {
    type: Number,
    default: 3
  },
  uploadUrl: {
    type: String,
    default: ''
  }
})

const fullUploadUrl = computed(() => props.uploadUrl || `${BASE_URL}/upload`)

const emit = defineEmits(['update:modelValue'])

/**
 * el-upload 文件列表
 * - 有 raw：本地新选
 * - 有 url：已存在
 */
const fileList = ref([])

/**
 * 回显外部图片（编辑态）
 */
const inited = ref(false)

watch(
  () => props.modelValue,
  (urls) => {
    if (inited.value) return

    fileList.value = urls.map((url, index) => ({
      uid: Date.now() + index,
      name: url.split('/').pop() || 'image',
      url,
      status: 'success'
    }))

    inited.value = true
  },
  { immediate: true }
)


/**
 * 选择文件（不上传）
 */
const handleChange = (file, files) => {
  fileList.value = files
}

/**
 * 校验
 */
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.warning('只能选择图片')
  }
  return isImage
}

/**
 * 删除
 */
const handleRemove = (file, files) => {
  fileList.value = files
  // 只 emit 已上传的图片 url（不是 blob:）
  emit(
    'update:modelValue',
    files
      .filter(f => f.url && !f.url.startsWith('blob:'))
      .map(f => f.url)
  )
}


/**
 * 预览
 */
const previewVisible = ref(false)
const previewUrl = ref('')

const handlePreview = (file) => {
  previewUrl.value = file.url || URL.createObjectURL(file.raw)
  previewVisible.value = true
}

/**
 * ======= 暴露给父组件的关键方法 =======
 * 保存时统一上传
 */
const uploadAll = async () => {
  console.log('进入 uploadAll')

  const uploadedUrls = []

  for (const file of fileList.value) {
    console.log('当前文件', file)

    // ✅ 只跳过【真正已上传的】
    if (file.url && file.url.startsWith('http')) {
      uploadedUrls.push(file.url)
      continue
    }

    // 新选文件
    if (!file.raw) {
      console.warn('没有 raw，跳过', file)
      continue
    }

    const formData = new FormData()
    formData.append('file', file.raw)

    console.log('开始上传', file.name)

    const res = await fetch(fullUploadUrl.value, {
      method: 'POST',
      body: formData
    })

    const data = await res.json()
    console.log('上传结果 data =', data)

    if (!data.success || !data.data?.url) {
      throw new Error('图片上传失败')
    }

    // 🔥 用服务器 url 覆盖 blob
    file.url = data.data.url
    uploadedUrls.push(file.url)
  }

  emit('update:modelValue', uploadedUrls)
  return uploadedUrls
}


defineExpose({
  uploadAll
})
</script>
