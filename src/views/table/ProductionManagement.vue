<template>
  <div class="production-management">
    <div class="page-header">
      <h2>生产管理</h2>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" type="card">
      <!-- 工艺标准管理 -->
      <el-tab-pane label="工艺标准管理" name="standard">
        <div class="section">
          <div class="section-header">
            <h3>工艺标准列表</h3>
            <el-button type="primary" @click="handleAddStandard">
              <el-icon-plus /> 添加工艺标准
            </el-button>
          </div>

          <!-- 工艺标准表格 -->
          <el-table :data="sortedStandardList" style="width: 100%" border>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="brand" label="牌号" min-width="120" />
            <el-table-column prop="effectiveBatchNo" label="生效批次" min-width="120" />
            <el-table-column prop="materialCode" label="加料编码" min-width="120" />
            <el-table-column prop="materialRatio" label="加料比例(%)" min-width="120" />
            <el-table-column prop="flavorCode" label="加香编码" width="120" />
            <el-table-column prop="flavorRatio" label="加香比例(%)" width="120" />
            <el-table-column prop="processDoc" label="工艺单文件" min-width="150">
              <template #default="scope">
                <div v-if="Array.isArray(scope.row.processDoc) && scope.row.processDoc.length > 0" class="image-preview-list">
                  <el-image
                    v-for="(imgUrl, index) in scope.row.processDoc"
                    :key="index"
                    :src="imgUrl"
                    style="width: 80px; height: 80px; margin-right: 8px; cursor: pointer;"
                    fit="cover"
                    @click="openImagePreview(imgUrl)"
                  />
                </div>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column prop="updateTime" label="更新时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleEditStandard(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="handleDeleteStandard(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 批次配置管理 -->
      <el-tab-pane label="批次配置管理" name="config">
        <div class="section">
          <div class="section-header">
            <h3>批次配置列表</h3>
            <el-button type="primary" @click="handleAddConfig">
              <el-icon-plus /> 添加批次配置
            </el-button>
          </div>

          <!-- 批次配置表格 -->
          <el-table :data="configList" style="width: 100%" border>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="brand" label="牌号" min-width="120" />
            <el-table-column prop="effectiveBatchNo" label="生效批次" min-width="120" />
            <el-table-column prop="materialCode" label="料编码" min-width="120" />
            <el-table-column prop="materialRatio" label="加料比例(%)" min-width="120" />
            <el-table-column prop="flavorCode" label="加香编码" width="120" />
            <el-table-column prop="flavorRatio" label="加香比例(%)" width="120" />
            <el-table-column prop="processDoc" label="工艺单文件" min-width="150">
              <template #default="scope">
                <div v-if="Array.isArray(scope.row.processDoc) && scope.row.processDoc.length > 0" class="image-preview-list">
                  <el-image
                    v-for="(imgUrl, index) in scope.row.processDoc"
                    :key="index"
                    :src="imgUrl"
                    style="width: 80px; height: 80px; margin-right: 8px; cursor: pointer;"
                    fit="cover"
                    @click="openImagePreview(imgUrl)"
                  />
                </div>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="150" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column prop="updateTime" label="更新时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleEditConfig(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="handleDeleteConfig(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 工艺标准编辑弹窗 -->
    <el-dialog
      v-model="standardDialogVisible"
      :title="standardForm.id ? '编辑工艺标准' : '添加工艺标准'"
      width="500px"
    >
      <el-form :model="standardForm" label-width="100px" style="max-width: 400px" ref="standardFormRef">
        <el-form-item label="牌号" required>
          <el-select v-model="standardForm.brand" placeholder="请选择牌号" @change="onBrandChange">
            <el-option
              v-for="grade in tobaccoGrades"
              :key="grade.id"
              :label="grade.gradeName"
              :value="grade.gradeName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="料编码" required>
          <el-input v-model="standardForm.materialCode" placeholder="请输入料编码" />
        </el-form-item>
        <el-form-item label="加料比例(%)" required>
          <el-input-number
            v-model="standardForm.materialRatio"
            :min="0"
            :max="100"
            :precision="2"
            placeholder="请输入加料比例"
          />
        </el-form-item>
        <el-form-item label="加香编码" required>
          <el-input v-model="standardForm.flavorCode" placeholder="请输入加香编码" />
        </el-form-item>
        <el-form-item label="加香比例(%)" required>
          <el-input-number
            v-model="standardForm.flavorRatio"
            :min="0"
            :max="100"
            :precision="2"
            placeholder="请输入加香比例"
          />
        </el-form-item>
        <el-form-item label="生效批次" required>
          <el-input v-model="standardForm.effectiveBatchNo" placeholder="请输入生效批次，例如：YZP2501003" />
        </el-form-item>
        <el-form-item label="工艺单文件">
          <UploadImage
            v-model="standardForm.processDoc"
            :max-count="1"
            ref="uploadImageRef"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="standardForm.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="standardDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitStandardForm">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批次配置编辑弹窗 -->
    <el-dialog
      v-model="configDialogVisible"
      :title="configForm.id ? '编辑批次配置' : '添加批次配置'"
      width="500px"
    >
      <el-form :model="configForm" label-width="100px" style="max-width: 400px" ref="configFormRef">
        <el-form-item label="牌号" required>
          <el-select v-model="configForm.brand" placeholder="请选择牌号" @change="onBrandChange">
            <el-option
              v-for="grade in tobaccoGrades"
              :key="grade.id"
              :label="grade.gradeName"
              :value="grade.gradeName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="料编码" required>
          <el-input v-model="configForm.materialCode" placeholder="请输入料编码" />
        </el-form-item>
        <el-form-item label="加料比例(%)" required>
          <el-input-number
            v-model="configForm.materialRatio"
            :min="0"
            :max="100"
            :precision="2"
            placeholder="请输入加料比例"
          />
        </el-form-item>
        <el-form-item label="加香编码" required>
          <el-input v-model="configForm.flavorCode" placeholder="请输入加香编码" />
        </el-form-item>
        <el-form-item label="加香比例(%)" required>
          <el-input-number
            v-model="configForm.flavorRatio"
            :min="0"
            :max="100"
            :precision="2"
            placeholder="请输入加香比例"
          />
        </el-form-item>
        <el-form-item label="生效批次" required>
          <el-input v-model="configForm.effectiveBatchNo" placeholder="请输入生效批次，例如：YZP2501003" />
        </el-form-item>
        <el-form-item label="工艺单文件">
          <UploadImage
            v-model="configForm.processDoc"
            :max-count="1"
            ref="uploadImageRef"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="configForm.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="configDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitConfigForm">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 图片预览弹窗 -->
    <el-dialog v-model="previewVisible" title="图片预览" width="60%">
      <img :src="previewUrl" style="width: 100%; height: auto;" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import UploadImage from '@/components/UploadImage/index.vue'
import { getStandardList, addStandard, updateStandard, deleteStandard, getAllTobaccoGrades, addConfig, getConfigList } from '@/api/from/production'

// 当前激活的标签页
const activeTab = ref('standard')

// 烟叶品牌信息
const tobaccoGrades = ref([])

// 工艺标准数据
const standardList = ref([])
// 批次配置数据
const configList = ref([])

// 弹窗控制
const standardDialogVisible = ref(false)
const configDialogVisible = ref(false)

// 图片预览弹窗
const previewVisible = ref(false)
const previewUrl = ref('')

// 表单和组件引用
const standardFormRef = ref(null)
const uploadImageRef = ref(null)
const configProcessUploadRef = ref(null)
const configNoticeUploadRef = ref(null)
const configFormRef = ref(null)

// 表单数据
const standardForm = reactive({
  id: null,
  brand: '',
  materialCode: '',
  materialRatio: null,
  flavorCode: '',
  flavorRatio: 0,
  effectiveBatchNo: '',
  processDoc: [],
  remark: '',
  createUser: null,
})

const configForm = reactive({
  id: null,
  brand: '',
  materialCode: '',
  materialRatio: null,
  flavorCode: '',
  flavorRatio: null,
  effectiveBatchNo: '',
  processDoc: [],
  remark: '',
  createUser: null,
})

// 计算可用的牌号列表（从工艺标准中获取）
const availableBrands = computed(() => {
  return [...new Set(standardList.value.map(item => item.brand))]
})

// 排序后的工艺标准列表
const sortedStandardList = computed(() => {
  return [...standardList.value].sort((a, b) => a.brand.localeCompare(b.brand))
})

// 牌号改变时生成默认生效批次
const onBrandChange = (selectedBrand) => {
  const selectedGrade = tobaccoGrades.value.find(grade => grade.gradeName === selectedBrand)
  if (selectedGrade) {
    const now = new Date()
    const year = (now.getFullYear() % 100).toString()
    const month = (now.getMonth() + 1).toString().padStart(2, '0')
    standardForm.effectiveBatchNo = `${selectedGrade.batchNumber}${year}${month}`
    configForm.effectiveBatchNo = `${selectedGrade.batchNumber}${year}${month}`
  }
}

// 加载工艺标准列表
const loadStandardList = async () => {
  try {
    const res = await getStandardList()
    standardList.value = res.data.map(item => ({
      ...item,
      processDoc: item.processDoc ? JSON.parse(item.processDoc) : []
    }))
  } catch (error) {
    console.error('加载工艺标准列表失败:', error)
    ElMessage.error('加载数据失败')
  }
}

// 重置工艺标准表单
const resetStandardForm = () => {
  Object.assign(standardForm, {
    id: null,
    brand: '',
    materialCode: '',
    materialRatio: null,
    flavorCode: '',
    flavorRatio: 0,
    effectiveBatchNo: '',
    processDoc: [],
    remark: ''
  })
}

// 重置批次配置表单
const resetConfigForm = () => {
  Object.assign(configForm, {
    id: null,
    brand: '',
    materialCode: '',
    materialRatio: null,
    flavorCode: '',
    flavorRatio: null,
    effectiveBatchNo: '',
    processDoc: [],
    remark: ''
  })
}

// 处理添加工艺标准
const handleAddStandard = () => {
  resetStandardForm()
  standardDialogVisible.value = true
}

// 处理编辑工艺标准
const handleEditStandard = (row) => {
  Object.assign(standardForm, row)
  standardDialogVisible.value = true
}

// 处理删除工艺标准
const handleDeleteStandard = async (row) => {
  try {
    await deleteStandard(row.id)
    ElMessage.success('删除成功')
    loadStandardList() // 刷新列表
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败，请重试')
  }
}

// 提交工艺标准表单
const submitStandardForm = async () => {
  try {
    // 先上传图片
    if (uploadImageRef.value) {
      await uploadImageRef.value.uploadAll()
    }

    const submitData = {
      brand: standardForm.brand,
      materialCode: standardForm.materialCode,
      materialRatio: standardForm.materialRatio,
      flavorCode: standardForm.flavorCode,
      flavorRatio: standardForm.flavorRatio,
      effectiveBatchNo: standardForm.effectiveBatchNo,
      processDoc: JSON.stringify(standardForm.processDoc),
      remark: standardForm.remark,
      createUser: localStorage.getItem('userId')
    }

    if (standardForm.id) {
      // 编辑
      // await updateStandard(standardForm.id, submitData)
      console.log('提交数据:', { id: standardForm.id, ...submitData })
      ElMessage.success('更新成功')
    } else {
      // 添加
       await addStandard(submitData)
      console.log('提交数据:', submitData)
      ElMessage.success('添加成功')
    }

    standardDialogVisible.value = false
    loadStandardList() // 刷新列表
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请重试')
  }
}

// 处理添加批次配置
const handleAddConfig = () => {
  resetConfigForm()
  configDialogVisible.value = true
}

// 处理编辑批次配置
const handleEditConfig = (row) => {
  Object.assign(configForm, row)
  configDialogVisible.value = true
}

// 处理删除批次配置
const handleDeleteConfig = (row) => {
  configList.value = configList.value.filter(item => item.id !== row.id)
  ElMessage.success('删除成功')
}

// 提交批次配置表单
const submitConfigForm = async () => {
  try {
    // 先上传图片
    if (uploadImageRef.value) {
      await uploadImageRef.value.uploadAll()
    }

    const currentTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    
    if (configForm.id) {
      // 编辑
      const index = configList.value.findIndex(item => item.id === configForm.id)
      if (index !== -1) {
        configList.value[index] = {
          ...configForm,
          updateTime: currentTime
        }
        ElMessage.success('更新成功')
      }
    } else {
      // 添加
      const newConfig = {
        ...configForm,
        id: Date.now(),
        createTime: currentTime,
        updateTime: currentTime
      }
      configList.value.push(newConfig)
      addConfig(newConfig)
      ElMessage.success('添加成功')
    }
    
    configDialogVisible.value = false
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请重试')
  }
}

// 图片预览方法
const openImagePreview = (imgUrl) => {
  previewUrl.value = imgUrl
  previewVisible.value = true
}

// 初始化数据
onMounted(async () => {
  configList.value = await getConfigList()
  const res = await getAllTobaccoGrades()
  tobaccoGrades.value = res.data
  loadStandardList()
})
</script>

<style scoped>
.production-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.dialog-footer {
  text-align: right;
}
</style>