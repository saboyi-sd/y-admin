<template>
    <div class="data-board-container">
      <!-- 顶部导航栏 -->
      <header class="bg-dark-light py-3 px-6 flex justify-between items-center border-b border-primary/30">
        <div class="flex items-center space-x-3">
          <i class="fa fa-industry text-primary text-2xl"></i>
          <h1 class="text-xl md:text-2xl font-bold text-shadow">制丝车间智能生产设备监控平台</h1>
        </div>
        <div class="flex items-center space-x-6">
          <div class="text-info flex items-center">
            <i class="fa fa-calendar-o mr-2"></i>
            <span>{{ currentDate }}</span>
          </div>
          <div class="text-info flex items-center">
            <i class="fa fa-clock-o mr-2"></i>
            <span>{{ currentTime }}</span>
          </div>
          <div class="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm flex items-center">
            <i class="fa fa-refresh mr-1 animate-spin"></i>
            <span>实时更新</span>
          </div>
        </div>
      </header>
  
      <!-- 主内容区 -->
      <main class="p-4 md:p-6 grid grid-cols-1 md:grid-cols-4 grid-rows-3 gap-4 md:gap-6 h-[calc(100vh-70px)]">
        <!-- 核心指标卡片组 -->
        <section class="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- 总产量 -->
          <div class="bg-dark-lighter rounded-lg p-4 card-shadow border border-primary/20 flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-info text-sm md:text-base">今日总产量</h3>
                <p class="text-3xl md:text-4xl font-bold mt-2 text-primary">{{ formatNumber(totalOutput) }}</p>
                <p class="text-success text-xs md:text-sm mt-1 flex items-center">
                  <i class="fa fa-arrow-up mr-1"></i> 8.2% <span class="text-info ml-1">较昨日</span>
                </p>
              </div>
              <div class="bg-primary/20 p-3 rounded-lg">
                <i class="fa fa-cubes text-primary text-xl md:text-2xl"></i>
              </div>
            </div>
            <div class="w-full h-1 bg-gray-700 rounded-full mt-3 overflow-hidden">
              <div class="bg-primary h-full rounded-full" :style="{ width: '78%' }"></div>
            </div>
            <p class="text-xs text-info mt-2">目标：16,500 kg</p>
          </div>
  
          <!-- 生产效率 -->
          <div class="bg-dark-lighter rounded-lg p-4 card-shadow border border-success/20 flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-info text-sm md:text-base">生产效率</h3>
                <p class="text-3xl md:text-4xl font-bold mt-2 text-success">{{ productionEfficiency }}%</p>
                <p class="text-success text-xs md:text-sm mt-1 flex items-center">
                  <i class="fa fa-arrow-up mr-1"></i> 3.1% <span class="text-info ml-1">较昨日</span>
                </p>
              </div>
              <div class="bg-success/20 p-3 rounded-lg">
                <i class="fa fa-tachometer text-success text-xl md:text-2xl"></i>
              </div>
            </div>
            <div class="w-full h-1 bg-gray-700 rounded-full mt-3 overflow-hidden">
              <div class="bg-success h-full rounded-full" :style="{ width: productionEfficiency + '%' }"></div>
            </div>
            <p class="text-xs text-info mt-2">目标：≥90%</p>
          </div>
  
          <!-- 产品合格率 -->
          <div class="bg-dark-lighter rounded-lg p-4 card-shadow border border-warning/20 flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-info text-sm md:text-base">产品合格率</h3>
                <p class="text-3xl md:text-4xl font-bold mt-2 text-warning">{{ qualifiedRate }}%</p>
                <p class="text-danger text-xs md:text-sm mt-1 flex items-center">
                  <i class="fa fa-arrow-down mr-1"></i> 0.2% <span class="text-info ml-1">较昨日</span>
                </p>
              </div>
              <div class="bg-warning/20 p-3 rounded-lg">
                <i class="fa fa-check-circle text-warning text-xl md:text-2xl"></i>
              </div>
            </div>
            <div class="w-full h-1 bg-gray-700 rounded-full mt-3 overflow-hidden">
              <div class="bg-warning h-full rounded-full" :style="{ width: qualifiedRate + '%' }"></div>
            </div>
            <p class="text-xs text-info mt-2">目标：≥99.5%</p>
          </div>
  
          <!-- 设备利用率 -->
          <div class="bg-dark-lighter rounded-lg p-4 card-shadow border border-info/20 flex flex-col justify-between">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-info text-sm md:text-base">设备利用率</h3>
                <p class="text-3xl md:text-4xl font-bold mt-2 text-info">{{ equipmentUtilization }}%</p>
                <p class="text-success text-xs md:text-sm mt-1 flex items-center">
                  <i class="fa fa-arrow-up mr-1"></i> 1.5% <span class="text-info ml-1">较昨日</span>
                </p>
              </div>
              <div class="bg-info/20 p-3 rounded-lg">
                <i class="fa fa-cogs text-info text-xl md:text-2xl"></i>
              </div>
            </div>
            <div class="w-full h-1 bg-gray-700 rounded-full mt-3 overflow-hidden">
              <div class="bg-info h-full rounded-full" :style="{ width: equipmentUtilization + '%' }"></div>
            </div>
            <p class="text-xs text-info mt-2">目标：≥85%</p>
          </div>
        </section>
  
        <!-- 生产执行与进度 -->
        <section class="md:col-span-2 row-span-2 bg-dark-lighter rounded-lg p-4 card-shadow border border-primary/20">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold flex items-center">
              <i class="fa fa-calendar-check-o text-primary mr-2"></i>
              生产执行与进度
            </h2>
            <div class="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
              今日计划{{ productionPlans.length }}批
            </div>
          </div>
          
          <div class="h-[calc(100%-40px)] overflow-y-auto pr-1 flex flex-col">
            <div class="flex-1 flex flex-col justify-center">
              <!-- 已移除整体四区进度展示，保留每条生产计划的步骤条显示 -->
              <!-- 每个生产计划按四个工区显示步骤进度 -->
              <div class="mt-4 space-y-3">
                <div v-for="plan in productionPlans" :key="plan.id" class="bg-dark-light rounded-lg p-3 border">
                  <div class="flex justify-between items-center mb-2">
                    <div class="flex items-center space-x-3">
                      <strong class="text-sm">{{ plan.id }}</strong>
                      <div class="text-sm text-info">{{ plan.product }}</div>
                      <div class="text-xs text-muted">{{ plan.time }}</div>
                    </div>
                    <div class="text-xs text-info">已完成: <strong>{{ plan.completed }} kg</strong></div>
                  </div>

                  <el-steps :active="stageIndexForPlan(plan)" finish-status="success" align-center>
                    <el-step v-for="step in getPlanSteps(plan)" :key="step.key" :title="step.label"></el-step>
                  </el-steps>

                  <div v-if="plan.stageProgress !== undefined" class="w-full h-2 bg-gray-700 rounded-full mt-3 overflow-hidden">
                    <div class="h-full rounded-full bg-primary" :style="{ width: plan.stageProgress + '%' }"></div>
                  </div>

                  <div class="flex justify-between text-xs text-info mt-2">
                    <div>当前阶段: <strong>{{ getStageLabel(plan.stage) }}</strong></div>
                    <div>阶段进度: <strong>{{ plan.stageProgress }}%</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
  
        <!-- 设备运行状态 -->
        <section class="md:col-span-2 row-span-1 bg-dark-lighter rounded-lg p-4 card-shadow border border-primary/20">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold flex items-center">
              <i class="fa fa-cogs text-primary mr-2"></i>
              设备运行状态
            </h2>
            <div class="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
              共{{ equipmentList.length }}台设备
            </div>
          </div>
          
          <div ref="scrollContainer" class="h-[calc(100%-40px)] overflow-x-auto pr-2 custom-scrollbar">
            <div class="flex space-x-3 h-full min-w-max pb-2">
              <div v-for="equipment in equipmentList" :key="equipment.id" 
                   class="bg-dark-light rounded-lg p-3 flex flex-col items-center justify-center text-center border w-24" 
                   :class="getEquipmentBorderClass(equipment.status)">
                <div class="w-10 h-10 rounded-full flex items-center justify-center mb-2" 
                     :class="getEquipmentBgClass(equipment.status)">
                  <i class="fa" :class="getEquipmentIcon(equipment.status)"></i>
                </div>
                <p class="text-xs mb-1">{{ equipment.name }}</p>
                <p class="text-xs font-medium" :class="getEquipmentTextClass(equipment.status)">{{ equipment.statusText }}</p>
              </div>
            </div>
          </div>
        </section>
  
        <!-- 能耗监控 -->
        <section class="md:col-span-1 row-span-1 bg-dark-lighter rounded-lg p-4 card-shadow border border-primary/20">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold flex items-center">
              <i class="fa fa-bolt text-primary mr-2"></i>
              能耗监控
            </h2>
          </div>
          
          <div class="h-[calc(100%-40px)] overflow-y-auto pr-1">
            <div class="space-y-5 pb-2">
              <div v-for="energy in energyConsumption" :key="energy.type">
                <div class="flex justify-between text-sm mb-1">
                  <span>{{ energy.type }} - 总</span>
                  <span :class="energy.colorClass">{{ energy.total }}</span>
                </div>
                <div class="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full rounded-full" :class="energy.bgColor" :style="{ width: energy.totalWidth + '%' }"></div>
                </div>
                <div class="grid grid-cols-2 gap-2 mt-2 text-xs">
                  <div v-for="detail in energy.details" :key="detail.name">
                    <div class="flex justify-between mb-1">
                      <span>{{ detail.name }}</span>
                      <span>{{ detail.value }}</span>
                    </div>
                    <div class="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div class="h-full rounded-full" :class="energy.bgColor" :style="{ width: detail.width + '%' }"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="text-xs text-info text-center mt-2">
                数据为今日累计消耗
              </div>
            </div>
          </div>
        </section>
  
        <!-- 异常告警 -->
        <section class="md:col-span-1 row-span-1 bg-dark-lighter rounded-lg p-4 card-shadow border border-danger/30">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold flex items-center">
              <i class="fa fa-bell text-danger mr-2 animate-pulse-slow"></i>
              异常告警
            </h2>
            <div class="text-xs bg-danger/20 text-danger px-2 py-1 rounded-full">
              {{ alerts.length }}条告警
            </div>
          </div>
          <div class="space-y-3 h-[calc(100%-40px)] overflow-y-auto pr-1">
            <div v-for="alert in alerts" :key="alert.id" 
                 class="bg-dark-light p-2 rounded-lg border-l-2" 
                 :class="getAlertBorderClass(alert.level)">
              <div class="flex justify-between items-start">
                <p class="text-sm font-medium">{{ alert.title }}</p>
                <span class="text-xs text-info">{{ alert.time }}</span>
              </div>
              <p class="text-xs text-info mt-1">{{ alert.description }}</p>
            </div>
          </div>
        </section>
      </main>
  
      <!-- 退出全屏按钮 -->
      <button class="exit-fullscreen-btn" @click="exitFullScreen">
        退出全屏
      </button>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted, onUnmounted, computed, nextTick } from 'vue'
  import { useRouter } from 'vue-router'
  
  const router = useRouter()
  
  // 响应式数据
  const currentDate = ref('')
  const currentTime = ref('')
  const totalOutput = ref(12856)
  const productionEfficiency = ref(92.5)
  const qualifiedRate = ref(99.3)
  const equipmentUtilization = ref(87.8)
  
  const scrollContainer = ref(null)
  
  // 生产计划数据
  const productionPlans = reactive([
    { id: 'A-20251101', product: '兰州(硬珍品)', time: '08:00-10:00', status: 'completed', completed: '2,500', progress: 100, stage: 'leaf-cabinet', stageProgress: 100 },
    { id: 'A-20251102', product: '兰州（黑中支）', time: '10:00-12:00', status: 'completed', completed: '2,500', progress: 100, stage: 'packing', stageProgress: 100 },
    { id: 'A-20251103', product: '利群（新版）', time: '12:00-14:00', status: 'completed', completed: '2,500', progress: 100, stage: 'packing', stageProgress: 100 },
    { id: 'A-20251104', product: '兰州（小青支）', time: '14:00-16:00', status: 'in-progress', completed: '1,625', progress: 65, stage: 'drying', stageProgress: 55 },
    { id: 'A-20251105', product: '兰州（桥）', time: '16:00-18:00', status: 'pending', completed: '0', progress: 0, stage: 'cutting', stageProgress: 0 },
    { id: 'A-20251106', product: '兰州（星河）', time: '18:00-20:00', status: 'pending', completed: '0', progress: 0, stage: 'cutting', stageProgress: 0 },
    { id: 'A-20251107', product: '兰州（硬珍品）', time: '20:00-22:00', status: 'pending', completed: '0', progress: 0, stage: 'leaf-out', stageProgress: 0 },
    { id: 'A-20251108', product: '利群（新版）', time: '22:00-00:00', status: 'pending', completed: '0', progress: 0, stage: 'cutting', stageProgress: 0 }
  ])

  // areaProgress 已取消（按每条计划步骤展示）
  
  // 设备列表数据
  const equipmentList = reactive([
    { id: 1, name: '切丝机#A', status: 'running', statusText: '运行中' },
    { id: 2, name: '切丝机#B', status: 'running', statusText: '运行中' },
    { id: 3, name: '烘丝机#A', status: 'low-load', statusText: '低负荷' },
    { id: 4, name: '烘丝机#B', status: 'running', statusText: '运行中' },
    { id: 5, name: '混丝机#A', status: 'fault', statusText: '故障' },
    { id: 6, name: '储丝柜#A', status: 'standby', statusText: '待机' },
    { id: 7, name: '储丝柜#B', status: 'running', statusText: '运行中' },
    { id: 8, name: '加料机#A', status: 'running', statusText: '运行中' },
    { id: 9, name: '加料机#B', status: 'running', statusText: '运行中' },
    { id: 10, name: '真空回潮#A', status: 'standby', statusText: '待机' },
    { id: 11, name: '除尘系统', status: 'warning', statusText: '压力低' },
    { id: 12, name: '输送系统', status: 'running', statusText: '运行中' },
    { id: 13, name: '松散回潮#A', status: 'running', statusText: '运行中' },
    { id: 14, name: '松散回潮#B', status: 'standby', statusText: '待机' }
  ])
  
  // 能耗数据
  const energyConsumption = reactive([
    { 
      type: '电力消耗', 
      total: '286 kWh', 
      colorClass: 'text-warning',
      bgColor: 'bg-warning',
      totalWidth: 72,
      details: [
        { name: '切丝机', value: '98 kWh', width: 65 },
        { name: '烘丝机', value: '124 kWh', width: 83 }
      ]
    },
    { 
      type: '水资源消耗', 
      total: '12.5 m³', 
      colorClass: 'text-primary',
      bgColor: 'bg-primary',
      totalWidth: 58,
      details: [
        { name: '清洗系统', value: '8.2 m³', width: 66 },
        { name: '冷却系统', value: '4.3 m³', width: 45 }
      ]
    },
    { 
      type: '蒸汽消耗', 
      total: '8.3 t', 
      colorClass: 'text-success',
      bgColor: 'bg-success',
      totalWidth: 65,
      details: [
        { name: '烘丝机', value: '5.7 t', width: 73 },
        { name: '加湿系统', value: '2.6 t', width: 48 }
      ]
    },
    { 
      type: '压缩空气', 
      total: '386 m³', 
      colorClass: 'text-info',
      bgColor: 'bg-info',
      totalWidth: 62,
      details: [
        { name: '气动设备', value: '245 m³', width: 70 },
        { name: '控制系统', value: '141 m³', width: 51 }
      ]
    }
  ])
  
  // 告警数据
  const alerts = reactive([
    { id: 1, title: '混丝机#1故障', time: '13:45', level: 'danger', description: '轴承温度异常升高，已停机检修' },
    { id: 2, title: '烘丝机#1低负荷', time: '14:12', level: 'warning', description: '生产负荷低于设定阈值，建议调整' },
    { id: 3, title: '原料供应预警', time: '14:25', level: 'warning', description: 'A类原料库存不足，预计2小时后耗尽' }
  ])
  
  // 工具函数
  const formatNumber = (num) => {
    return num.toLocaleString('zh-CN')
  }
  
  const getStatusColor = (status) => {
    const colors = {
      'completed': 'bg-success',
      'in-progress': 'bg-warning',
      'pending': 'bg-info'
    }
    return colors[status] || 'bg-info'
  }
  
  const getStatusBgColor = (status) => {
    const colors = {
      'completed': 'bg-success',
      'in-progress': 'bg-warning',
      'pending': 'bg-info'
    }
    return colors[status] || 'bg-info'
  }
  
  const getEquipmentBorderClass = (status) => {
    const classes = {
      'running': 'border-success/30',
      'low-load': 'border-warning/30',
      'fault': 'border-danger/30',
      'standby': 'border-info/30',
      'warning': 'border-warning/30'
    }
    return classes[status] || 'border-info/30'
  }
  
  const getEquipmentBgClass = (status) => {
    const classes = {
      'running': 'bg-success/20',
      'low-load': 'bg-warning/20',
      'fault': 'bg-danger/20',
      'standby': 'bg-info/20',
      'warning': 'bg-warning/20'
    }
    return classes[status] || 'bg-info/20'
  }
  
  const getEquipmentIcon = (status) => {
    const icons = {
      'running': 'fa-check text-success',
      'low-load': 'fa-exclamation text-warning',
      'fault': 'fa-times text-danger',
      'standby': 'fa-pause text-info',
      'warning': 'fa-exclamation text-warning'
    }
    return icons[status] || 'fa-pause text-info'
  }
  
  const getEquipmentTextClass = (status) => {
    const classes = {
      'running': 'text-success',
      'low-load': 'text-warning',
      'fault': 'text-danger',
      'standby': 'text-info',
      'warning': 'text-warning'
    }
    return classes[status] || 'text-info'
  }

  // 工序顺序与辅助方法
  const stageOrder = ['vacuum', 'feeding', 'drying', 'flavor']

  // 根据具体计划返回对应的四个步骤（珍品与其他烟叶的流程不同）
  const getPlanSteps = (plan) => {
    const product = (plan && plan.product) ? String(plan.product) : ''
    // 识别珍品（包含'珍'或'珍品'）
    const isZhenpin = /珍/.test(product)
    if (isZhenpin) {
      return [
        { key: 'leaf-out', label: '片烟出库' },
        { key: 'vacuum', label: '真空回潮' },
        { key: 'feeder', label: '加料机' },
        { key: 'leaf-cabinet', label: '叶柜' }
      ]
    }

    // 默认其它烟叶流程
    return [
      { key: 'cutting', label: '切丝机' },
      { key: 'drying', label: '烘丝机' },
      { key: 'flavoring', label: '加香机' },
      { key: 'packing', label: '装箱站' }
    ]
  }

  const stageIndexForPlan = (plan) => {
    const steps = getPlanSteps(plan).map(s => s.key)
    const idx = steps.indexOf(plan && plan.stage ? plan.stage : '')
    return idx === -1 ? 0 : idx
  }

  const getStageLabel = (stage) => {
    const map = {
      // 珍品流程
      'leaf-out': '片烟出库',
      'vacuum': '真空回潮',
      'feeder': '加料机',
      'leaf-cabinet': '叶柜',
      // 其它烟叶流程
      'cutting': '切丝机',
      'drying': '烘丝机',
      'flavoring': '加香机',
      'packing': '装箱站',
      // 旧 keys / fallback
      'feeding': '加料区',
      'flavor': '加香区'
    }
    return map[stage] || stage || '-'
  }
  
  const getAlertBorderClass = (level) => {
    const classes = {
      'danger': 'border-danger',
      'warning': 'border-warning'
    }
    return classes[level] || 'border-warning'
  }
  
  // 时间更新
  const updateDateTime = () => {
    const now = new Date()
    
    // 日期格式化
    currentDate.value = now.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\//g, '-')
    
    // 时间格式化
    currentTime.value = now.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }
  
  // 模拟数据更新
  const randomVariation = (baseValue, range) => {
    return baseValue + (Math.random() * range * 2 - range)
  }
  
  const updateData = () => {
    // 更新总产量
    totalOutput.value = Math.round(randomVariation(totalOutput.value, 50))
    
    // 更新生产效率
    productionEfficiency.value = parseFloat(randomVariation(productionEfficiency.value, 0.3).toFixed(1))
    
    // 更新产品合格率
    qualifiedRate.value = parseFloat(randomVariation(qualifiedRate.value, 0.1).toFixed(1))
    
    // 更新设备利用率
    equipmentUtilization.value = parseFloat(randomVariation(equipmentUtilization.value, 0.2).toFixed(1))
  }
  
  // 自动滚动功能
  let scrollTimer = null
  let isPaused = false
  
  const startScrolling = () => {
    if (scrollTimer) clearInterval(scrollTimer)
    
    const scrollSpeed = 3
    const scrollInterval = 200
    
    scrollTimer = setInterval(() => {
      if (isPaused || !scrollContainer.value) return
      
      const container = scrollContainer.value
      const content = container.querySelector('.flex')
      
      if (!content) return
      
      const contentWidth = content.scrollWidth
      const containerWidth = container.clientWidth
      
      // 滚动到最右侧时重置
      if (container.scrollLeft + containerWidth >= contentWidth - 10) {
        container.scrollLeft = 0
      } else {
        container.scrollLeft += scrollSpeed
      }
    }, scrollInterval)
  }
  
  // 全屏功能
  const enterFullScreen = () => {
    const element = document.documentElement
    if (element.requestFullscreen) {
      element.requestFullscreen()
    } else if (element.mozRequestFullScreen) {
      element.mozRequestFullScreen()
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen()
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen()
    }
  }
  
  const exitFullScreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    }
    router.push('/')
  }
  
  const handleFullScreenChange = () => {
    if (!document.fullscreenElement) {
      router.push('/')
    }
  }
  
  // 生命周期
  onMounted(() => {
    // 初始化时间
    updateDateTime()
    
    // 设置定时器
    const timeInterval = setInterval(updateDateTime, 1000)
    const dataInterval = setInterval(updateData, 5000)
    
    // 启动自动滚动
    nextTick(() => {
      startScrolling()
    })
    
    // 设置滚动事件监听
    if (scrollContainer.value) {
      scrollContainer.value.addEventListener('mouseenter', () => {
        isPaused = true
      })
      
      scrollContainer.value.addEventListener('mouseleave', () => {
        isPaused = false
      })
    }
    
    // 进入全屏
    enterFullScreen()
    document.addEventListener('fullscreenchange', handleFullScreenChange)
    
    // 清理函数
    onUnmounted(() => {
      clearInterval(timeInterval)
      clearInterval(dataInterval)
      if (scrollTimer) clearInterval(scrollTimer)
      document.removeEventListener('fullscreenchange', handleFullScreenChange)
      exitFullScreen()
    })
  })
  </script>
  
  <style scoped>
  .data-board-container {
    width: 100vw;
    height: 100vh;
    background: #000;
    color: #fff;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
    overflow: hidden;
  }
  
  .exit-fullscreen-btn {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 10px 20px;
    background: rgba(255, 255, 255, 0.2);
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    z-index: 10000;
  }
  
  .exit-fullscreen-btn:hover {
    background: rgba(255, 255, 255, 0.3);
  }
  
  /* 自定义滚动条样式 */
  .custom-scrollbar::-webkit-scrollbar {
    height: 6px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(22, 93, 255, 0.3);
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(22, 93, 255, 0.5);
  }
  
  /* 动画效果 */
  .animate-pulse-slow {
    animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
  
  .card-shadow {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }
  
  .text-shadow {
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }
  
  .border-glow {
    box-shadow: 0 0 10px rgba(22, 93, 255, 0.5);
  }
  </style>