<template>
  <div class="attendance-main">
    <div class="page-heading">
      <div>
        <h2>考勤管理</h2>
        <p>班长手工画考勤，排班计划不参与考勤统计。</p>
      </div>
    </div>

    <el-row :gutter="18">
      <el-col
        v-for="item in entries"
        :key="item.path"
        :xs="24"
        :sm="12"
        :lg="6"
      >
        <el-card class="entry-card" shadow="hover" @click="router.push(item.path)">
          <div class="entry-icon" :class="item.tone">
            <el-icon><component :is="item.icon" /></el-icon>
          </div>
          <div class="entry-title">{{ item.title }}</div>
          <div class="entry-desc">{{ item.description }}</div>
          <el-button link type="primary">{{ item.action }}</el-button>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="rules-card" shadow="never">
      <template #header>
        <span>当前考勤口径</span>
      </template>
      <div class="rules">
        <div><strong>白班：</strong>DAY，全天 1 天，半天 0.5 天。</div>
        <div><strong>中班：</strong>MID 和 NIGHT，全天 1 天，半天 0.5 天。</div>
        <div><strong>延点/离岗：</strong>独立明细维护，不写入每日考勤矩阵。</div>
        <div><strong>未录数据：</strong>导出显示“未录”，不自动视为缺勤。</div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  Clock,
  DataAnalysis,
  DocumentChecked,
  Tickets
} from '@element-plus/icons-vue'

const router = useRouter()

const entries = [
  {
    title: '考勤日管理',
    description: '选择班组、员工和日期，手工登记白班、中班、夜班及半天。',
    action: '开始画考勤',
    path: '/system/attendance/day',
    icon: Clock,
    tone: 'blue'
  },
  {
    title: '延点离岗明细',
    description: '独立维护延点和离岗记录，不进入日考勤单元格。',
    action: '维护明细',
    path: '/system/attendance/events',
    icon: Tickets,
    tone: 'orange'
  },
  {
    title: '月度汇总与导出',
    description: '查看白班、中班、总出勤，导出月度 Excel。',
    action: '查看汇总',
    path: '/system/attendance/overview',
    icon: DataAnalysis,
    tone: 'green'
  },
  {
    title: '请假审批',
    description: '处理员工请假申请和两级审批。',
    action: '进入审批',
    path: '/system/attendance/settings',
    icon: DocumentChecked,
    tone: 'gray'
  }
]
</script>

<style scoped>
.attendance-main {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-heading {
  margin-bottom: 20px;
}

.page-heading h2 {
  margin: 0 0 8px;
  color: #303133;
  font-size: 24px;
}

.page-heading p {
  margin: 0;
  color: #909399;
}

.entry-card {
  height: 220px;
  margin-bottom: 18px;
  cursor: pointer;
  border-radius: 8px;
}

.entry-card :deep(.el-card__body) {
  height: 100%;
  box-sizing: border-box;
}

.entry-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 22px;
  margin-bottom: 18px;
}

.entry-icon.blue {
  background: #e9f3ff;
  color: #337ecc;
}

.entry-icon.orange {
  background: #fff3e5;
  color: #c67c18;
}

.entry-icon.green {
  background: #e8f7ec;
  color: #2f7d46;
}

.entry-icon.gray {
  background: #eef0f3;
  color: #606266;
}

.entry-title {
  margin-bottom: 10px;
  color: #303133;
  font-size: 17px;
  font-weight: 600;
}

.entry-desc {
  min-height: 58px;
  margin-bottom: 14px;
  color: #606266;
  line-height: 1.6;
  font-size: 13px;
}

.rules-card {
  margin-top: 8px;
}

.rules {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 28px;
  color: #606266;
  line-height: 1.7;
}

@media (max-width: 768px) {
  .rules {
    grid-template-columns: 1fr;
  }
}
</style>
