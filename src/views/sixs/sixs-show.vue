<template>
    <div class="sixs-statistics">
      <!-- 页面标题和日期选择 -->
      <div class="page-header">
        <h2 class="page-title">6S任务完成情况统计</h2>
        <div class="date-selector">
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="loadStatistics"
          />
          <el-button 
            type="primary" 
            @click="exportReport"
            :loading="exporting"
          >
            <el-icon><Download /></el-icon>
            导出日报
          </el-button>
        </div>
      </div>
  
      <!-- 统计概览卡片 -->
      <div class="overview-cards">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total-tasks">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.totalTasks }}</div>
              <div class="stat-label">总任务数</div>
            </div>
          </div>
        </el-card>
  
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon completed">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.completedTasks }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-card>
  
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.pendingTasks }}</div>
              <div class="stat-label">待完成</div>
            </div>
          </div>
        </el-card>
  
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon completion-rate">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.completionRate }}%</div>
              <div class="stat-label">完成率</div>
            </div>
          </div>
        </el-card>
  
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon timeout">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.timeoutTasks }}</div>
              <div class="stat-label">超时任务</div>
            </div>
          </div>
        </el-card>
  
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon failed">
              <el-icon><CloseBold /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.failedTasks }}</div>
              <div class="stat-label">抽检不合格</div>
            </div>
          </div>
        </el-card>
      </div>
  
      <!-- 图表区域 -->
      <div class="charts-section">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <span>分组完成情况</span>
              </template>
              <div ref="groupChart" class="chart-container"></div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <span>班次完成情况</span>
              </template>
              <div ref="shiftChart" class="chart-container"></div>
            </el-card>
          </el-col>
        </el-row>
  
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="24">
            <el-card class="chart-card">
              <template #header>
                <span>完成率趋势（近7天）</span>
              </template>
              <div ref="trendChart" class="chart-container"></div>
            </el-card>
          </el-col>
        </el-row>
      </div>
  
      <!-- 详细数据表格 -->
      <div class="detail-section">
        <el-card>
          <template #header>
            <div class="table-header">
              <span>详细任务完成情况</span>
              <div class="table-actions">
                <el-select v-model="tableFilter.groupId" placeholder="全部分组" clearable>
                  <el-option
                    v-for="group in groups"
                    :key="group.id"
                    :label="group.name"
                    :value="group.id"
                  />
                </el-select>
                <el-select v-model="tableFilter.shiftId" placeholder="全部班次" clearable>
                  <el-option
                    v-for="shift in shifts"
                    :key="shift.id"
                    :label="shift.name"
                    :value="shift.id"
                  />
                </el-select>
              </div>
            </div>
          </template>
  
          <el-table
            :data="filteredTaskDetails"
            stripe
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column prop="taskName" label="任务名称" min-width="180" />
            <el-table-column label="所属分组" min-width="120">
              <template #default="{ row }">
                {{ getGroupName(row.groupId) }}
              </template>
            </el-table-column>
            <el-table-column label="班次" min-width="100">
              <template #default="{ row }">
                {{ getShiftName(row.shiftId) }}
              </template>
            </el-table-column>
            <el-table-column label="负责员工" min-width="120">
              <template #default="{ row }">
                {{ row.employeeName }}
              </template>
            </el-table-column>
            <el-table-column label="计划完成时间" min-width="140">
              <template #default="{ row }">
                {{ formatTime(row.plannedTime) }}
              </template>
            </el-table-column>
            <el-table-column label="实际完成时间" min-width="140">
              <template #default="{ row }">
                {{ formatTime(row.actualTime) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="完成情况" min-width="100">
              <template #default="{ row }">
                <span :class="getCompletionClass(row)">
                  {{ getCompletionText(row) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="抽检结果" min-width="100">
              <template #default="{ row }">
                <el-tag 
                  v-if="row.spotCheckResult" 
                  :type="row.spotCheckResult === 'pass' ? 'success' : 'danger'" 
                  size="small"
                >
                  {{ row.spotCheckResult === 'pass' ? '合格' : '不合格' }}
                </el-tag>
                <span v-else class="text-muted">未抽检</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="viewTaskDetail(row)">
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
  
      <!-- 任务详情对话框 -->
      <el-dialog v-model="detailDialogVisible" title="任务完成详情" width="700px">
        <div v-if="selectedTask" class="task-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="任务名称">{{ selectedTask.taskName }}</el-descriptions-item>
            <el-descriptions-item label="所属分组">{{ getGroupName(selectedTask.groupId) }}</el-descriptions-item>
            <el-descriptions-item label="班次">{{ getShiftName(selectedTask.shiftId) }}</el-descriptions-item>
            <el-descriptions-item label="负责员工">{{ selectedTask.employeeName }}</el-descriptions-item>
            <el-descriptions-item label="计划完成时间">{{ formatTime(selectedTask.plannedTime) }}</el-descriptions-item>
            <el-descriptions-item label="实际完成时间">{{ formatTime(selectedTask.actualTime) }}</el-descriptions-item>
            <el-descriptions-item label="任务内容" :span="2">{{ selectedTask.content }}</el-descriptions-item>
            <el-descriptions-item label="提交图片" :span="2">
              <div class="image-list" v-if="selectedTask.images && selectedTask.images.length">
                <div 
                  v-for="(image, index) in selectedTask.images" 
                  :key="index"
                  class="image-item"
                  @click="previewImage(image)"
                >
                  <el-image
                    :src="image"
                    :preview-src-list="selectedTask.images"
                    fit="cover"
                  />
                </div>
              </div>
              <span v-else class="text-muted">无图片</span>
            </el-descriptions-item>
            <el-descriptions-item label="抽检结果" :span="2">
              <div v-if="selectedTask.spotCheck">
                <el-tag 
                  :type="selectedTask.spotCheck.result === 'pass' ? 'success' : 'danger'" 
                  size="small"
                >
                  {{ selectedTask.spotCheck.result === 'pass' ? '合格' : '不合格' }}
                </el-tag>
                <div v-if="selectedTask.spotCheck.result === 'fail'" class="failure-reason">
                  <strong>不通过原因：</strong>{{ selectedTask.spotCheck.reason }}
                </div>
                <div class="check-time">
                  <strong>抽检时间：</strong>{{ formatTime(selectedTask.spotCheck.time) }}
                </div>
              </div>
              <span v-else class="text-muted">未抽检</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <template #footer>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted, computed, nextTick } from 'vue'
  import { onUnmounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import * as echarts from 'echarts'
  import { 
    Download, 
    Document, 
    CircleCheck, 
    Clock, 
    TrendCharts, 
    Warning, 
    CloseBold 
  } from '@element-plus/icons-vue'
  
  // 数据状态
  const loading = ref(false)
  const exporting = ref(false)
  const detailDialogVisible = ref(false)
  const selectedDate = ref(new Date().toISOString().split('T')[0]) // 默认今天
  
  // 图表引用
  const groupChart = ref()
  const shiftChart = ref()
  const trendChart = ref()
  
  // 图表实例
  let groupChartInstance = null
  let shiftChartInstance = null
  let trendChartInstance = null
  
  // 数据
  const groups = ref([
    { id: 1, name: '片烟入库', isActive: true },
    { id: 2, name: '片烟出库', isActive: true },
    { id: 3, name: '机械手', isActive: true },
    { id: 4, name: '切片区', isActive: true },
    { id: 5, name: '真空回潮', isActive: true },
    { id: 6, name: '增温增湿', isActive: true },
    { id: 7, name: '切丝区', isActive: true },
    { id: 8, name: '烘丝区', isActive: true }
  ])
  
  const shifts = ref([
    { id: 1, name: '白班', isActive: true },
    { id: 2, name: '中班', isActive: true }
  ])
  
  // 概览数据
  const overview = reactive({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    completionRate: 0,
    timeoutTasks: 0,
    failedTasks: 0
  })
  
  // 表格筛选
  const tableFilter = reactive({
    groupId: '',
    shiftId: ''
  })
  
  // 任务详情数据
  const taskDetails = ref([])
  const selectedTask = ref(null)
  
  // 计算属性
  const filteredTaskDetails = computed(() => {
    return taskDetails.value.filter(task => {
      if (tableFilter.groupId && task.groupId !== parseInt(tableFilter.groupId)) return false
      if (tableFilter.shiftId && task.shiftId !== parseInt(tableFilter.shiftId)) return false
      return true
    })
  })
  
  const getGroupName = computed(() => (groupId) => {
    const group = groups.value.find(g => g.id === groupId)
    return group ? group.name : '-'
  })
  
  const getShiftName = computed(() => (shiftId) => {
    const shift = shifts.value.find(s => s.id === shiftId)
    return shift ? shift.name : '-'
  })
  
  // 方法
  const loadStatistics = async () => {
    loading.value = true
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // 模拟概览数据
      Object.assign(overview, {
        totalTasks: 156,
        completedTasks: 142,
        pendingTasks: 14,
        completionRate: 91,
        timeoutTasks: 8,
        failedTasks: 6
      })
      
      // 模拟任务详情数据
      taskDetails.value = [
        {
          id: 1,
          taskName: '1号真空回潮机检查',
          groupId: 1,
          shiftId: 1,
          employeeName: '张三',
          plannedTime: '2024-01-15 12:00:00',
          actualTime: '2024-01-15 11:45:00',
          status: 'completed',
          content: '1号真空回潮机清洁与检查，确保设备运行正常',
          images: [
            'https://fuss10.elemecdn.com/a/3f/3302e58f9a181d2509f3dc0fa68b0jpeg.jpeg',
            'https://fuss10.elemecdn.com/1/34/19aa98b1fcb2781c4fba33d850549jpeg.jpeg'
          ],
          spotCheckResult: 'pass',
          spotCheck: {
            result: 'pass',
            time: '2024-01-15 14:30:00',
            inspector: '李班长'
          }
        },
        {
          id: 2,
          taskName: 'A线回箱轨道清洁',
          groupId: 1,
          shiftId: 1,
          employeeName: '李四',
          plannedTime: '2024-01-15 12:00:00',
          actualTime: '2024-01-15 13:15:00',
          status: 'completed',
          content: 'A线回箱轨道及地面清洁，确保无积尘杂物',
          images: [
            'https://fuss10.elemecdn.com/0/6f/e35ff375812e6b0020b6b4e8f9583jpeg.jpeg'
          ],
          spotCheckResult: 'fail',
          spotCheck: {
            result: 'fail',
            reason: '轨道有油污未清理干净',
            time: '2024-01-15 15:20:00',
            inspector: '王质检'
          }
        },
        {
          id: 3,
          taskName: '设备保养',
          groupId: 1,
          shiftId: 1,
          employeeName: '王五',
          plannedTime: '2024-01-15 12:00:00',
          actualTime: null,
          status: 'pending',
          content: '按照保养手册执行设备保养',
          images: [],
          spotCheckResult: null
        },
        {
          id: 4,
          taskName: '2号真空回潮机检查',
          groupId: 1,
          shiftId: 2,
          employeeName: '赵六',
          plannedTime: '2024-01-15 20:00:00',
          actualTime: '2024-01-15 19:30:00',
          status: 'completed',
          content: '2号真空回潮机运行检查',
          images: [
            'https://fuss10.elemecdn.com/9/bb/e27858e973f5d7d3904835f46abbdjpeg.jpeg'
          ],
          spotCheckResult: null
        },
        {
          id: 5,
          taskName: '机械手日常检查',
          groupId: 3,
          shiftId: 1,
          employeeName: '钱七',
          plannedTime: '2024-01-15 12:00:00',
          actualTime: '2024-01-15 12:30:00',
          status: 'completed',
          content: '检查机械手运行状态和清洁',
          images: [
            'https://fuss10.elemecdn.com/d/e6/c4d93a3805b3a3f3238bef4f3fa78jpeg.jpeg'
          ],
          spotCheckResult: 'pass',
          spotCheck: {
            result: 'pass',
            time: '2024-01-15 16:10:00',
            inspector: '李班长'
          }
        }
      ]
      
      // 初始化图表
      initCharts()
      
    } catch (error) {
      ElMessage.error('加载统计数据失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }
  
  const initCharts = () => {
    // 分组完成情况图表
    if (groupChart.value) {
      groupChartInstance = echarts.init(groupChart.value)
      const groupOption = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          data: groups.value.map(g => g.name)
        },
        series: [
          {
            name: '任务分布',
            type: 'pie',
            radius: ['50%', '70%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: groups.value.map(group => ({
              value: Math.floor(Math.random() * 30) + 10,
              name: group.name
            }))
          }
        ]
      }
      groupChartInstance.setOption(groupOption)
    }
    
    // 班次完成情况图表
    if (shiftChart.value) {
      shiftChartInstance = echarts.init(shiftChart.value)
      const shiftOption = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['完成', '待完成', '超时', '不合格']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '白班',
            type: 'bar',
            stack: 'total',
            emphasis: {
              focus: 'series'
            },
            data: [65, 8, 5, 3],
            itemStyle: {
              color: '#5470c6'
            }
          },
          {
            name: '中班',
            type: 'bar',
            stack: 'total',
            emphasis: {
              focus: 'series'
            },
            data: [77, 6, 3, 3],
            itemStyle: {
              color: '#91cc75'
            }
          }
        ]
      }
      shiftChartInstance.setOption(shiftOption)
    }
    
    // 趋势图表
    if (trendChart.value) {
      trendChartInstance = echarts.init(trendChart.value)
      const trendOption = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['完成率', '超时率']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['01-09', '01-10', '01-11', '01-12', '01-13', '01-14', '01-15']
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            formatter: '{value}%'
          }
        },
        series: [
          {
            name: '完成率',
            type: 'line',
            data: [88, 92, 85, 90, 89, 93, 91],
            itemStyle: {
              color: '#5470c6'
            },
            lineStyle: {
              width: 3
            }
          },
          {
            name: '超时率',
            type: 'line',
            data: [8, 5, 12, 7, 9, 4, 5],
            itemStyle: {
              color: '#ee6666'
            },
            lineStyle: {
              width: 3
            }
          }
        ]
      }
      trendChartInstance.setOption(trendOption)
    }
  }
  
  const formatTime = (timeStr) => {
    if (!timeStr) return '-'
    return timeStr.split(' ')[1]?.substring(0, 5) || timeStr
  }
  
  const getStatusType = (status) => {
    const types = {
      'completed': 'success',
      'pending': 'warning',
      'timeout': 'danger'
    }
    return types[status] || 'info'
  }
  
  const getStatusText = (status) => {
    const texts = {
      'completed': '已完成',
      'pending': '待完成',
      'timeout': '已超时'
    }
    return texts[status] || '未知'
  }
  
  const getCompletionClass = (task) => {
    if (task.status !== 'completed') return ''
    
    const planned = new Date(task.plannedTime)
    const actual = new Date(task.actualTime)
    
    if (actual <= planned) return 'on-time'
    return 'delayed'
  }
  
  const getCompletionText = (task) => {
    if (task.status !== 'completed') return '-'
    
    const planned = new Date(task.plannedTime)
    const actual = new Date(task.actualTime)
    
    if (actual <= planned) return '按时完成'
    
    const delayMinutes = Math.round((actual - planned) / (1000 * 60))
    return `延迟${delayMinutes}分钟`
  }
  
  const viewTaskDetail = (task) => {
    selectedTask.value = task
    detailDialogVisible.value = true
  }
  
  const previewImage = (imageUrl) => {
    // Element Plus的image组件已经支持预览，这里不需要额外处理
    console.log('预览图片:', imageUrl)
  }
  
  const exportReport = async () => {
    exporting.value = true
    try {
      // 模拟导出操作
      await new Promise(resolve => setTimeout(resolve, 1500))
      ElMessage.success('日报导出成功')
    } catch (error) {
      ElMessage.error('导出失败')
    } finally {
      exporting.value = false
    }
  }
  
  // 窗口大小变化时重绘图表
  const handleResize = () => {
    if (groupChartInstance) groupChartInstance.resize()
    if (shiftChartInstance) shiftChartInstance.resize()
    if (trendChartInstance) trendChartInstance.resize()
  }
  
  // 生命周期
  onMounted(() => {
    loadStatistics()
    window.addEventListener('resize', handleResize)
  })
  
  // 清理

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    if (groupChartInstance) groupChartInstance.dispose()
    if (shiftChartInstance) shiftChartInstance.dispose()
    if (trendChartInstance) trendChartInstance.dispose()
  })
  </script>
  
  <style scoped>
  .sixs-statistics {
    padding: 20px;
    background-color: #f5f7fa;
    min-height: 100vh;
  }
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    background-color: #fff;
    padding: 20px;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .page-title {
    margin: 0;
    color: #303133;
    font-size: 20px;
    font-weight: 500;
  }
  
  .date-selector {
    display: flex;
    gap: 15px;
    align-items: center;
  }
  
  .overview-cards {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 15px;
    margin-bottom: 20px;
  }
  
  .stat-card {
    border-radius: 6px;
  }
  
  .stat-content {
    display: flex;
    align-items: center;
    padding: 10px 0;
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 15px;
    font-size: 24px;
    color: white;
  }
  
  .stat-icon.total-tasks {
    background-color: #409eff;
  }
  
  .stat-icon.completed {
    background-color: #67c23a;
  }
  
  .stat-icon.pending {
    background-color: #e6a23c;
  }
  
  .stat-icon.completion-rate {
    background-color: #909399;
  }
  
  .stat-icon.timeout {
    background-color: #f56c6c;
  }
  
  .stat-icon.failed {
    background-color: #f56c6c;
  }
  
  .stat-info {
    flex: 1;
  }
  
  .stat-value {
    font-size: 24px;
    font-weight: bold;
    color: #303133;
    line-height: 1;
    margin-bottom: 5px;
  }
  
  .stat-label {
    font-size: 14px;
    color: #909399;
  }
  
  .charts-section {
    margin-bottom: 20px;
  }
  
  .chart-card {
    border-radius: 4px;
  }
  
  .chart-container {
    height: 300px;
    width: 100%;
  }
  
  .detail-section {
    margin-bottom: 20px;
  }
  
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .table-actions {
    display: flex;
    gap: 15px;
  }
  
  .task-detail {
    padding: 10px 0;
  }
  
  .image-list {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  
  .image-item {
    width: 100px;
    height: 100px;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    border: 1px solid #e8e8e8;
  }
  
  .image-item:hover {
    border-color: #409eff;
  }
  
  .failure-reason {
    margin-top: 8px;
    padding: 8px;
    background-color: #fef0f0;
    border-radius: 4px;
    color: #f56c6c;
  }
  
  .check-time {
    margin-top: 8px;
    font-size: 14px;
    color: #909399;
  }
  
  .text-muted {
    color: #909399;
    font-style: italic;
  }
  
  .on-time {
    color: #67c23a;
    font-weight: 500;
  }
  
  .delayed {
    color: #e6a23c;
    font-weight: 500;
  }
  
  /* 响应式设计 */
  @media (max-width: 1200px) {
    .overview-cards {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  
  @media (max-width: 768px) {
    .overview-cards {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .page-header {
      flex-direction: column;
      gap: 15px;
      align-items: flex-start;
    }
    
    .charts-section .el-col {
      width: 100%;
    }
  }
  </style>