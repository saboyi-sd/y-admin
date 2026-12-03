<template>
  <div class="container">

    <!-- 入口卡片 -->
    <el-row :gutter="20" class="mb">
      <el-col :span="6">
        <el-card class="entry-card" @click="go('safety')">
          <h3>安全考核</h3>
          <p>安全操作 · 隐患整改</p>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="entry-card" @click="go('site')">
          <h3>现场考核</h3>
          <p>现场管理</p>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="entry-card" @click="go('process')">
          <h3>工艺考核</h3>
          <p>工艺纪律 · 操作规范</p>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="entry-card" @click="goProcessRule">
          <h3>工艺纪律规定</h3>
          <p>查看工艺纪律详细规定</p>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb">
      <el-col :span="6">
        <el-statistic title="本月考核总数" :value="stats.total" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="安全考核" :value="stats.safety" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="现场考核" :value="stats.site" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="工艺考核" :value="stats.process" />
      </el-col>
    </el-row>

    <!-- 图表区 -->
    <el-row :gutter="20" class="mb">
      <el-col :span="12">
        <el-card>
          <h4>考核类型占比</h4>
          <div ref="typeChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <h4>班次分析</h4>
          <div ref="shiftChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近记录 -->
    <el-card>
      <h4>最近考核记录</h4>
      <el-table :data="recentList" size="small" style="margin-top:10px;">
        <el-table-column prop="type" label="考核类型" width="120" />
        <el-table-column prop="shift" label="班次" width="80" />
        <el-table-column prop="date" label="时间" width="120" />
        <el-table-column prop="content" label="问题描述" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { getDashboardStats, getTypeDistribution, getShiftAnalysis } from '@/api/sixs/assessment'

const router = useRouter()

/* ---------- 路由 ---------- */
const go = (type) => {
  router.push(`/assessment/${type}`)
}

// 跳转到工艺纪律规定
const goProcessRule = () => {
  router.push('/assessment/processRule')
}


const stats = reactive({
  total: 0,
  safety: 0,
  site: 0,
  process: 0
})

const recentList = ref([]) // 等待后端接口填充

/* ---------- 图表 ---------- */
const typeChartRef = ref(null) // DOM容器
const shiftChartRef = ref(null) // DOM容器
const typeChartData = ref([]) // 类型占比数据
const shiftChartData = ref([]) // 班次分析数据

const loadData = async () => {
  try {
    // 1. 获取统计数据
    const statsRes = await getDashboardStats()
    Object.assign(stats, statsRes.data)

    // 2. 获取图表数据
    const typeRes = await getTypeDistribution()
    typeChartData.value = typeRes.data

    const shiftRes = await getShiftAnalysis()
    shiftChartData.value = shiftRes.data

    // 3. 初始化图表（确保DOM已渲染）
    nextTick(() => {
      initCharts()
    })
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

function initCharts() {
  // 类型占比图
  if (typeChartRef.value) {
    const typeChart = echarts.init(typeChartRef.value)
    typeChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { top: 'bottom' },
      series: [
        {
          name: '考核类型',
          type: 'pie',
          radius: '60%',
          data: typeChartData.value,
          label: { formatter: '{b}: {c} ({d}%)' }
        }
      ]
    })
  }
  // 班次分析图
  if (shiftChartRef.value) {
    const shiftChart = echarts.init(shiftChartRef.value)
    shiftChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: shiftChartData.value.map(item => item.shift)
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '班次',
          type: 'bar',
          data: shiftChartData.value.map(item => item.count)
        }
      ]
    })
  }
}

onMounted(() => {
  // 类型占比
  loadData()
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: auto;
}
.title {
  text-align: center;
  margin-bottom: 20px;
}
.mb {
  margin-bottom: 20px;
}
.entry-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.2s;
}
.entry-card:hover {
  transform: translateY(-6px);
}
.chart {
  height: 280px;
}
</style>
