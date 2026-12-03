<template>
  <el-card class="page-container">
    <!-- 右上角导出 -->
    <div class="top-actions">
      <el-button type="primary" @click="exportWord">
        导出 Word
      </el-button>
    </div>

    <h2 class="title">制丝车间工艺违纪通知单</h2>

    <!-- 基本信息 -->
    <el-divider content-position="left">基本信息</el-divider>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-form-item label="部门">
          <el-input v-model="form.dept" disabled />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="班次">
          <el-select v-model="form.shift" placeholder="请选择班次">
            <el-option label="甲班" value="甲班" />
            <el-option label="乙班" value="乙班" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="工序（机台）">
          <el-input v-model="form.process" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="责任人">
          <el-input v-model="form.person" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="时间">
          <el-date-picker
            v-model="form.time"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 违纪内容 -->
    <el-divider content-position="left">违纪内容</el-divider>

    <el-form-item label="违纪事由">
      <el-input
        v-model="form.violationReason"
        type="textarea"
        :rows="4"
        placeholder="请输入违纪事实描述"
      />

      <div style="margin-top: 6px">
        <el-button
          size="small"
          type="primary"
          :disabled="!form.violationReason"
          @click="matchRule"
        >
          匹配考核规则
        </el-button>
      </div>
    </el-form-item>

    <el-form-item label="考核意见">
      <el-input
        v-model="form.assessmentOpinion"
        type="textarea"
        :rows="3"
      />
    </el-form-item>

    <el-form-item label="备注">
      <el-input
        v-model="form.remark"
        type="textarea"
      />
    </el-form-item>

    <!-- 违纪照片上传 -->
    <el-form-item label="违纪照片">
      <UploadImage
        ref="uploadRef"
        v-model="form.photoUrls"
        :max-count="3"
      />
    </el-form-item>

    <!-- 培训 / 检查 -->
    <el-divider content-position="left">
      培训 / 整改 / 检查
    </el-divider>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-form-item label="培训人">
          <el-input v-model="form.trainer" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="责任人签字">
          <el-input v-model="form.personSign" />
        </el-form-item>
      </el-col>

      <el-col :span="24">
        <el-form-item label="整改效果">
          <el-input
            v-model="form.rectifyResult"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="检查结果">
          <el-input v-model="form.checkResult" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="检查人">
          <el-input v-model="form.checker" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="违纪检查人">
          <el-input v-model="form.violationChecker" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item label="部门负责人">
          <el-input v-model="form.leader" />
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 底部按钮 -->
    <div class="bottom-actions">
      <el-button type="success" @click="saveData">
        保存
      </el-button>
      <el-button @click="resetForm">
        重置
      </el-button>
    </div>

    <el-dialog
      v-model="ruleDialogVisible"
      title="请选择适用的考核规则"
      width="800px"
    >
      <el-table
        :data="matchedRules"
        highlight-current-row
        @row-dblclick="selectRule"
      >
        <el-table-column prop="ruleCode" label="规则编码" width="180" />
        <el-table-column prop="ruleSection" label="章节" width="100" />
        <el-table-column prop="ruleName" label="考核规则" />
        <el-table-column prop="penaltyAmount" label="处罚" width="120">
          <template #default="{ row }">
            {{ row.penaltyAmount }} {{ row.penaltyUnit }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>

import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { saveAssessment, exportProcessWord, matchAssessmentRule } from '@/api/sixs/assessment'
import UploadImage from '@/components/UploadImage/index.vue'

const uploadRef = ref(null)

const ruleDialogVisible = ref(false)
const matchedRules = ref([])

const form = reactive({
  dept: '制丝车间',
  shift: '',
  process: '',
  person: '',
  time: '',

  violationReason: '',
  assessmentOpinion: '',
  remark: '责任人对通报结果有异议的，可自通报下发之日起三日内当面向车间办公室进行反馈，逾期视为无意见。公示期间未经车间允许严禁任何人擅自揭取通报，如有违反从严从重处理。',

  trainer: '',
  personSign: '',
  rectifyResult: '',
  checkResult: '',
  checker: '',
  violationChecker: '',
  leader: '',
  photoUrls: [] // 新增字段：违纪照片url数组
})

// 默认时间 = 今天
onMounted(() => {
  form.time = new Date().toISOString().split('T')[0]
})

// 导出 Word
const exportWord = () => {
  const payload = {
    assessmentType: 'process',
    dept: form.dept,
    shift: form.shift,
    person: form.person,
    position: form.process,
    assessmentDate: form.time,
    content: form.violationReason,
    opinion: form.assessmentOpinion,
    remark: form.remark,
    trainer: form.trainer,
    rectifyResult: form.rectifyResult,
    checker: form.checker,
    leader: form.leader
  }

  exportProcessWord(payload).then(res => {
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '工艺违纪通知单.docx'
    link.click()
    URL.revokeObjectURL(link.href)
  })
}

const selectRule = (row) => {
  // 判断类型，默认生产
  let prefix = '根据《制丝车间生产过程管理规定及考核细则》';
  if (row.ruleType === '现场') {
    prefix = '根据《生产现场管理及考核办法》';
  } else if (row.ruleType === '安全') {
    prefix = '根据《制丝车间安全管理与考核实施细则》';
  }
  // 章节
  const section = row.ruleSection ? row.ruleSection + '，' : '';
  // 内容
  const content = row.ruleName || '';
  // 金额
  let penalty = '';
  if (row.penaltyAmount) {
    penalty = `，减发相关责任人当月绩效${row.penaltyAmount}${row.penaltyUnit || ''}`;
  }
  form.assessmentOpinion = `${prefix}${section}${content}${penalty}`;
  ruleDialogVisible.value = false;
}

const matchRule = async () => {
  if (!form.violationReason) {
    ElMessage.warning('请先输入违纪事由')
    return
  }
  const payload = {
    ruleType: 'PROCESS',
    keyword: form.violationReason
  }
  const res = await matchAssessmentRule(payload)
  console.log(res)
  matchedRules.value = res.data

  if (matchedRules.value.length === 0) {
    ElMessage.info('未匹配到考核规则，请人工填写')
    return
  }

  ruleDialogVisible.value = true
}


// 保存到数据库
const saveData = async () => {
  try {
    // 如果组件提供 uploadAll 方法，则先统一上传未上传文件
    if (uploadRef.value && uploadRef.value.uploadAll) {
      const uploaded = await uploadRef.value.uploadAll()
      form.photoUrls = uploaded || form.photoUrls
    }

    const payload = {
      assessmentType: 'process',
      dept: form.dept,
      shift: form.shift,
      person: form.person,
      position: form.process,
      assessmentDate: form.time,
      content: form.violationReason,
      opinion: form.assessmentOpinion,
      remark: form.remark,
      trainer: form.trainer,
      rectifyResult: form.rectifyResult,
      checker: form.checker,
      leader: form.leader,
      photoUrls: form.photoUrls // 新增违纪照片url数组
    }

    await saveAssessment(payload)
    ElMessage.success('保存成功')
    console.log(payload)
  } catch (err) {
    ElMessage.error(err.message || '上传或保存失败')
  }
}

// 重置
const resetForm = () => {
  Object.keys(form).forEach(key => form[key] = '')
  form.dept = '制丝车间'
  form.workshop = '制丝车间'
  form.time = new Date().toISOString().split('T')[0]
  form.remark = '责任人对通报结果有异议的，可自通报下发之日起三日内当面向车间办公室进行反馈，逾期视为无意见。公示期间未经车间允许严禁任何人擅自揭取通报，如有违反从严从重处理。'
}
</script>

<style scoped>
.page-container {
  max-width: 1000px;
  margin: auto;
  position: relative;
}
.title {
  text-align: center;
  margin-bottom: 20px;
}
.top-actions {
  position: absolute;
  right: 20px;
  top: 20px;
}
.bottom-actions {
  text-align: center;
  margin-top: 30px;
}
</style>
