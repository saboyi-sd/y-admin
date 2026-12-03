<template>
  <div class="grade-page">
    <div class="filter-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="牌号">
          <el-input
            v-model="query.gradeName"
            placeholder="请输入牌号"
            clearable
            style="width: 220px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增牌号</el-button>
    </div>

    <div class="table-panel">
      <div class="panel-heading">
        <span>牌号与产线关系</span>
        <span class="record-count">共 {{ filteredList.length }} 个牌号</span>
      </div>

      <el-table v-loading="loading" :data="pagedList" border stripe empty-text="暂无牌号">
        <el-table-column prop="gradeName" label="牌号" min-width="180" />
        <el-table-column prop="batchNumber" label="批次号前缀" min-width="130" />
        <el-table-column prop="weight" label="默认重量(KG)" width="130" align="right">
          <template #default="{ row }">{{ row.weight || '-' }}</template>
        </el-table-column>
        <el-table-column label="适用产线" min-width="280">
          <template #default="{ row }">
            <div v-if="row.lineCodes?.length" class="line-tags">
              <el-tag
                v-for="code in row.lineCodes"
                :key="code"
                :type="lineTagType(code)"
                effect="plain"
              >
                {{ lineLabel(code) }}
              </el-tag>
            </div>
            <span v-else class="empty-line">未配置</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="confirmDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-bar">
        <el-pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :page-sizes="[10, 20, 50]"
          :total="filteredList.length"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </div>

    <el-dialog
      v-model="dialog.visible"
      :title="dialog.mode === 'edit' ? '编辑牌号' : '新增牌号'"
      width="min(620px, 94vw)"
      destroy-on-close
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="牌号名称" prop="gradeName">
          <el-input v-model="form.gradeName" maxlength="255" placeholder="请输入牌号名称" />
        </el-form-item>
        <el-form-item label="批次号前缀" prop="batchNumber">
          <el-input v-model="form.batchNumber" maxlength="50" placeholder="例如：YZP" />
        </el-form-item>
        <el-form-item label="默认重量" prop="weight">
          <el-input v-model="form.weight" maxlength="50" placeholder="单位：KG">
            <template #append>KG</template>
          </el-input>
        </el-form-item>
        <el-form-item label="适用产线" prop="lineCodes">
          <el-checkbox-group v-model="form.lineCodes" class="line-options">
            <el-checkbox
              v-for="item in lineOptions"
              :key="item.code"
              :value="item.code"
            >
              {{ item.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="dialog.saving" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Plus, Refresh, Search } from '@element-plus/icons-vue'
import {
  addTobaccoGrade,
  deleteTobaccoGrade,
  getTobaccoGrades,
  updateTobaccoGrade
} from '@/api/system/tobaccoGrade'

const lineOptions = [
  { code: 'LEAF_A', label: '叶A' },
  { code: 'LEAF_B', label: '叶B' },
  { code: 'SILK_A', label: '丝A' },
  { code: 'SILK_B_C', label: '丝B/C' }
]

const loading = ref(false)
const gradeList = ref([])
const query = reactive({ gradeName: '' })
const page = reactive({ current: 1, size: 10 })
const formRef = ref()
const dialog = reactive({
  visible: false,
  mode: 'create',
  saving: false
})

const emptyForm = () => ({
  id: null,
  gradeName: '',
  batchNumber: '',
  weight: '',
  lineCodes: []
})

const form = reactive(emptyForm())
const rules = {
  gradeName: [{ required: true, message: '请输入牌号名称', trigger: 'blur' }],
  batchNumber: [{ required: true, message: '请输入批次号前缀', trigger: 'blur' }],
  weight: [
    {
      validator: (rule, value, callback) => {
        if (value && (!/^\d+(\.\d+)?$/.test(String(value)) || Number(value) <= 0)) {
          callback(new Error('默认重量必须是大于0的数字'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  lineCodes: [
    {
      type: 'array',
      required: true,
      min: 1,
      message: '至少选择一个适用产线',
      trigger: 'change'
    }
  ]
}

const filteredList = computed(() => {
  const keyword = query.gradeName.trim()
  if (!keyword) return gradeList.value
  return gradeList.value.filter(item => item.gradeName?.includes(keyword))
})

const pagedList = computed(() => {
  const start = (page.current - 1) * page.size
  return filteredList.value.slice(start, start + page.size)
})

watch(filteredList, () => {
  const maxPage = Math.max(1, Math.ceil(filteredList.value.length / page.size))
  if (page.current > maxPage) page.current = maxPage
})

const loadGrades = async () => {
  loading.value = true
  try {
    const response = await getTobaccoGrades()
    gradeList.value = response.data || []
  } catch (error) {
    gradeList.value = []
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  page.current = 1
}

const resetQuery = () => {
  query.gradeName = ''
  page.current = 1
}

const openCreate = () => {
  Object.assign(form, emptyForm())
  dialog.mode = 'create'
  dialog.visible = true
}

const openEdit = row => {
  Object.assign(form, {
    id: row.id,
    gradeName: row.gradeName || '',
    batchNumber: row.batchNumber || '',
    weight: row.weight || '',
    lineCodes: [...(row.lineCodes || [])]
  })
  dialog.mode = 'edit'
  dialog.visible = true
}

const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  const payload = {
    gradeName: form.gradeName.trim(),
    batchNumber: form.batchNumber.trim(),
    weight: form.weight ? String(form.weight).trim() : null,
    lineCodes: [...form.lineCodes]
  }

  dialog.saving = true
  try {
    if (dialog.mode === 'edit') {
      await updateTobaccoGrade(form.id, payload)
      ElMessage.success('牌号修改成功')
    } else {
      await addTobaccoGrade(payload)
      ElMessage.success('牌号新增成功')
    }
    dialog.visible = false
    await loadGrades()
  } catch (error) {
    // 请求层统一显示后端返回的原因。
  } finally {
    dialog.saving = false
  }
}

const confirmDelete = async row => {
  try {
    await ElMessageBox.confirm(
      `确定删除牌号“${row.gradeName}”吗？对应产线关系也会删除。`,
      '删除牌号',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      }
    )
    await deleteTobaccoGrade(row.id)
    ElMessage.success('牌号删除成功')
    await loadGrades()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      // 请求层统一显示错误。
    }
  }
}

const resetForm = () => {
  Object.assign(form, emptyForm())
  formRef.value?.clearValidate()
}

const lineLabel = code =>
  lineOptions.find(item => item.code === code)?.label || code

const lineTagType = code => {
  if (code === 'LEAF_A' || code === 'LEAF_B') return 'success'
  return 'primary'
}

onMounted(loadGrades)
</script>

<style scoped>
.grade-page {
  padding: 16px;
  background: #f5f7fa;
}

.filter-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
  padding: 16px 16px 0;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
}

.table-panel {
  overflow: hidden;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
  color: #303133;
  font-weight: 600;
}

.record-count {
  color: #909399;
  font-size: 13px;
  font-weight: 400;
}

.line-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.empty-line {
  color: #c0c4cc;
}

.line-options {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

@media (max-width: 768px) {
  .grade-page {
    padding: 12px;
  }

  .filter-bar {
    flex-direction: column;
  }

  .filter-bar :deep(.el-form-item),
  .filter-bar :deep(.el-input) {
    width: 100% !important;
  }

  .pagination-bar {
    justify-content: flex-start;
    overflow-x: auto;
  }
}
</style>
