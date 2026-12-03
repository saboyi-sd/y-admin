<template>
  <div class="ppt-carousel-container">
    <!-- 顶部标题栏 -->
    <el-header class="carousel-header">
      <div class="header-left">
        <div class="logo">
          <el-icon size="28" color="#C70000">
            <Flag />
          </el-icon>
        </div>
        <div class="header-text">
          <h1>制丝车间风采展</h1>
          <p>制丝车间第一、第二党支部</p>
        </div>
      </div>

      <div class="header-right">
        <el-text type="info" size="large" class="current-time">
          {{ currentTime }}
        </el-text>
        <el-tag type="warning" class="status-tag">运行中</el-tag>
        <el-button
          class="header-fullscreen-btn"
          type="info"
          size="small"
          :icon="FullScreen"
          @click="toggleFullscreen"
        >
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
      </div>
    </el-header>

    <!-- 主内容区域 -->
    <el-main class="carousel-main">
      <!-- 轮播图区域 -->
      <div class="carousel-wrapper">
        <!-- 轮播图 -->
        <div 
          class="carousel-content" 
          ref="carouselRef"
          @mouseenter="pauseAutoPlay"
          @mouseleave="resumeAutoPlay"
        >
          <transition-group name="slide-fade" tag="div" class="slides-container">
            <div 
              v-for="(slide, index) in slides" 
              :key="slide.id"
              class="slide-item"
              :class="{ active: currentIndex === index }"
              :style="{ transform: `translateX(${getSlidePosition(index)}%)` }"
            >
              <div class="slide-image-wrapper" :style="aspectStyleFor(slide)">
                <el-image
                  :src="slide.imageUrl"
                  :alt="slide.title"
                  class="slide-image"
                  :fit="fitFor(slide)"
                  :preview-src-list="previewImageList"
                  :initial-index="index"
                  :hide-on-click-modal="true"
                >
                  <template #placeholder>
                    <div class="image-slot">
                      <el-icon class="is-loading"><Loading /></el-icon>
                    </div>
                  </template>
                  <template #error>
                    <div class="image-slot">
                      <el-icon><Picture /></el-icon>
                      <span>图片加载失败</span>
                    </div>
                  </template>
                </el-image>
                
                <!-- 幻灯片遮罩层 -->
                <div class="slide-overlay">
                  <div class="slide-info">
                    <h3 class="slide-title">{{ slide.title }}</h3>
                    <p class="slide-desc">{{ slide.description }}</p>
                    <div class="slide-meta">
                      <el-tag type="success" size="small" class="slide-number">{{ slide.id }}</el-tag>
                      <el-tag type="info" size="small" class="slide-category">{{ slide.category }}</el-tag>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </transition-group>

          <!-- 导航按钮 -->
          <el-button 
            class="nav-btn prev-btn" 
            type="primary" 
            :icon="ArrowLeft" 
            circle 
            size="large"
            @click="prevSlide"
          />
          <el-button 
            class="nav-btn next-btn" 
            type="primary" 
            :icon="ArrowRight" 
            circle 
            size="large"
            @click="nextSlide"
          />
          <!-- exit fullscreen overlay button (visible when in fullscreen) -->
          <el-button
            v-if="isFullscreen"
            class="exit-fullscreen-btn"
            type="danger"
            size="medium"
            @click="toggleFullscreen"
          >退出全屏</el-button>
        </div>
      </div>
    </el-main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, reactive } from 'vue'
import { 
  Flag, 
  ArrowLeft, 
  ArrowRight, 
  VideoPlay, 
  VideoPause, 
  Refresh,
  FullScreen,
  OfficeBuilding,
  Calendar,
  Monitor,
  Picture,
  Loading
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 图片宽高比缓存（用于自适应容器）
const imageRatios = reactive({}) // { [id]: { w: number, h: number }}

// 幻灯片数据
const slides = ref([
  {
    id: 1,
    title: "党业融合 · 安全护航",
    description: "支部聚焦青年职工安全成长关键期，以党业融合推进组织建设，针对入厂两年内青年职工开展安全专题培训。车间安全员发挥党员先锋模范作用，牵头培训策划与实施。",
    imageUrl: "/uploads/a4de6c4a-5f90-4cc2-ab2b-6b9b91a6595d.jpg",
    thumbnailUrl: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80",
    category: "组织建设",
    status: "active",
    createdAt: "2025-12-01"
  },
  {
    id: 2,
    title: "降本增效 · 红色引擎",
    description: "制丝车间第一、第二党支部锚定'习惯过紧日子'要求，以党建激活降本增效'红色引擎'。党员带头深化系统性实践，推动多批次连续生产，优化设备电气控制与物料转运。",
    imageUrl: "/uploads/6eae31d3-c93e-4af8-a9d0-7105b620d9cc.jpg",
    thumbnailUrl: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80",
    category: "降本增效",
    status: "active",
    createdAt: "2025-11-28"
  },
  {
    id: 3,
    title: "精准控制 · 质量提升",
    description: "制丝车间第一、第二党支部以党建为引领，深耕工艺参数精准控制。党员技术骨干牵头梳理生产全流程参数，优化烘丝、加香加料及掺兑设备运行指标，构建精细化质量管控体系。",
    imageUrl: "/uploads/096723cf-6cc2-4378-9b4e-603ac771211c.jpg",
    thumbnailUrl: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80",
    category: "质量控制",
    status: "active",
    createdAt: "2025-11-25"
  },
  
])

// 响应式数据
const currentIndex = ref(0)
const isPlaying = ref(true)
const slideDuration = ref(5000)
const isFullscreen = ref(false)
const currentTime = ref('')
const lastUpdateTime = ref('')
const timer = ref(null)

// 计算属性
const currentSlide = computed(() => slides.value[currentIndex.value])
const progressPercentage = computed(() => ((currentIndex.value + 1) / slides.value.length) * 100)
const currentDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
})
const previewImageList = computed(() => slides.value.map(slide => slide.imageUrl))

// 速度刻度标记
const speedMarks = computed(() => ({
  1000: '1s',
  3000: '3s',
  5000: '5s',
  7000: '7s',
  10000: '10s'
}))

// 方法
const getSlidePosition = (index) => {
  return (index - currentIndex.value) * 100
}

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.value.length
}

const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + slides.value.length) % slides.value.length
}

  // Preload slide ratios so we can render appropriate aspect-ratio for each slide
  slides.value.forEach(s => loadImageRatio(s))
const goToSlide = (index) => {
  currentIndex.value = index
}

const togglePlay = () => {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) {
    startAutoPlay()
  } else {
    stopAutoPlay()
  }
}

const startAutoPlay = () => {
  stopAutoPlay()
  timer.value = setInterval(() => {
    nextSlide()
  }, slideDuration.value)
}

const stopAutoPlay = () => {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
}

const resetCarousel = () => {
  currentIndex.value = 0
  ElMessage.success('轮播已重置到第一张')
}

const toggleFullscreen = () => {
  const container = document.querySelector('.ppt-carousel-container')
  if (!isFullscreen.value) {
    if (container.requestFullscreen) {
      container.requestFullscreen()
    } else if (container.webkitRequestFullscreen) {
      container.webkitRequestFullscreen()
    } else if (container.msRequestFullscreen) {
      container.msRequestFullscreen()
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    }
  }
}

const handleSpeedChange = (value) => {
  slideDuration.value = value
  if (isPlaying.value) {
    startAutoPlay()
  }
}

const pauseAutoPlay = () => {
  if (isPlaying.value) {
    stopAutoPlay()
  }
}

const resumeAutoPlay = () => {
  if (isPlaying.value) {
    startAutoPlay()
  }
}

const updateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  
  currentTime.value = `${year}年${month}月${day}日 ${hour}:${minute}:${second}`
  
  // 每分钟更新一次最后更新时间
  if (minute === '00' && second === '00') {
    lastUpdateTime.value = `${hour}:${minute}`
  }
}

// slide detail actions removed (download/share/preview) as the detail UI was removed

// 监听全屏状态变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!(document.fullscreenElement || 
                          document.webkitFullscreenElement || 
                          document.msFullscreenElement)
}

// 生命周期钩子
onMounted(() => {
  startAutoPlay()
  updateTime()
  
  // 每秒更新时间
  const timeInterval = setInterval(updateTime, 1000)
  
  // 监听全屏变化
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('msfullscreenchange', handleFullscreenChange)
  
  // 键盘快捷键
  document.addEventListener('keydown', (e) => {
    switch(e.key) {
      case 'ArrowLeft':
        prevSlide()
        break
      case 'ArrowRight':
        nextSlide()
        break
      case ' ':
        togglePlay()
        e.preventDefault()
        break
      case 'f':
      case 'F':
        toggleFullscreen()
        break
    }
  })
  
  // 清理函数
  onUnmounted(() => {
    stopAutoPlay()
    clearInterval(timeInterval)
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.removeEventListener('msfullscreenchange', handleFullscreenChange)
  })
})

// 监听幻灯片切换

// 预加载并记录图片真实宽高
function loadImageRatio(slide) {
  if (!slide || !slide.imageUrl) return
  // already have ratio
  if (imageRatios[slide.id]) return

  const img = new Image()
  // try to avoid CORS blocking when possible
  img.crossOrigin = 'anonymous'
  img.src = slide.imageUrl
  img.onload = () => {
    // guard against 0
    const w = img.naturalWidth || img.width || 16
    const h = img.naturalHeight || img.height || 9
    imageRatios[slide.id] = { w, h }
  }
  img.onerror = () => {
    // fallback to 16:9
    imageRatios[slide.id] = { w: 16, h: 9 }
  }
}

// 格式化并返回内联样式（用于绑定到容器的 aspect-ratio）
function aspectStyleFor(slide) {
  const r = imageRatios[slide.id]
  if (r && r.w && r.h) {
    // Use numeric values: "w / h" works for CSS aspect-ratio
    return { aspectRatio: `${r.w} / ${r.h}` }
  }
  // fallback to 16/9
  return { aspectRatio: '16 / 9' }
}

// Decide whether to use 'contain' or 'cover' for a slide based on its ratio
function fitFor(slide) {
  const r = imageRatios[slide.id]
  if (r && r.w && r.h) {
    // if image is noticeably taller than wide, use contain so content isn't cropped
    if (r.h >= r.w * 1.1) return 'contain'
  }
  // default to cover for broad images to keep immersive layout
  return 'cover'
}
watch(currentIndex, (newIndex) => {
  console.log(`切换到第 ${newIndex + 1} 张幻灯片: ${slides.value[newIndex].title}`)
})

// watch slides array to preload any new images
watch(slides, (newSlides) => {
  if (newSlides && newSlides.length) {
    newSlides.forEach(s => loadImageRatio(s))
  }
}, { deep: true })
</script>

<style scoped>
.ppt-carousel-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

/* 背景装饰 */
.ppt-carousel-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 10% 20%, rgba(199, 0, 0, 0.05) 0%, transparent 20%),
    radial-gradient(circle at 90% 80%, rgba(255, 215, 0, 0.05) 0%, transparent 20%);
  z-index: 0;
}

/* 头部样式 */
.carousel-header {
  background: linear-gradient(90deg, rgba(199, 0, 0, 0.9) 0%, rgba(139, 0, 0, 0.8) 100%);
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
  position: relative;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logo {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-text h1 {
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 1px;
  margin: 0;
  text-shadow: 0 2px 5px rgba(0, 0, 0, 0.7);
}

.header-text p {
  font-size: 14px;
  opacity: 0.9;
  margin: 5px 0 0 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.current-time {
  font-size: 16px;
  font-weight: bold;
}

.status-tag {
  background: rgba(255, 255, 255, 0.2);
  border: none;
}

/* 主体内容 */
.carousel-main {
  flex: 1;
  padding: 0; /* remove inner padding so carousel can fill the full area */
  position: relative;
  z-index: 1;
  overflow: auto;
}

.carousel-wrapper {
  width: 100%;
  height: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* 轮播图容器 */
.carousel-content {
  position: relative;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  /* expand to fill available space under header for full-screen feel */
  height: 100%;
  flex: 1;
}

/* When the carousel container is fullscreen, hide the header and remove rounded corners/shadow */
.ppt-carousel-container:fullscreen .carousel-header,
.ppt-carousel-container:-webkit-full-screen .carousel-header,
.ppt-carousel-container:-ms-fullscreen .carousel-header {
  display: none;
}

.ppt-carousel-container:fullscreen .carousel-content,
.ppt-carousel-container:-webkit-full-screen .carousel-content,
.ppt-carousel-container:-ms-fullscreen .carousel-content {
  border-radius: 0;
  box-shadow: none;
  height: 100vh;
}

/* Exit fullscreen button that sits above the carousel when in fullscreen */
.exit-fullscreen-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 90;
  background: rgba(0,0,0,0.5);
  color: white;
  border: 1px solid rgba(255,255,255,0.12);
}

/* Small fullscreen button in the header */
.header-fullscreen-btn {
  margin-left: 12px;
}

.slides-container {
  display: flex;
  height: 100%;
  position: relative;
}

.slide-item {
  position: absolute;
  width: 100%;
  height: 100%;
  transition: transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  will-change: transform;
}

.slide-item.active {
  z-index: 2;
}

.slide-image-wrapper {
  width: 100%;
  /* Force a consistent aspect ratio for all slides (16:9). Modern browsers support aspect-ratio. */
  aspect-ratio: 16 / 9;
  max-height: 100%;
  position: relative;
  overflow: hidden; /* ensure cover cropping is clean */
  display: block;
}

.slide-image {
  width: 100%;
  height: 100%;
  /* keep ElImage's inner image centered when using cover */
  object-position: center center;
}

:deep(.slide-image .el-image__inner) {
  transition: transform 0.5s ease;
  /* object-fit will be controlled by ElImage.fit prop; keep centered by default */
  object-position: center center;
}

.slide-item:hover :deep(.slide-image .el-image__inner) {
  transform: scale(1.05);
}

.slide-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  padding: 30px;
  color: white;
  transform: translateY(100%);
  transition: transform 0.5s ease;
}

.slide-item:hover .slide-overlay {
  transform: translateY(0);
}

.slide-info {
  max-width: 800px;
  margin: 0 auto;
}

.slide-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #FFD700;
}

.slide-desc {
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.9;
  margin-bottom: 15px;
}

.slide-meta {
  display: flex;
  gap: 10px;
}

.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  color: white;
}

.nav-btn:hover {
  background: rgba(199, 0, 0, 0.9);
}

.prev-btn {
  left: 20px;
}

.next-btn {
  right: 20px;
}

/* lower UI removed (progress + control panel + thumbnails) */

.panel-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.control-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.speed-control {
  display: flex;
  align-items: center;
  gap: 10px;
}

.speed-label {
  font-size: 14px;
  opacity: 0.8;
}

/* 幻灯片指示器 */
/* slide indicators removed from UI */

.indicator-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 5px;
  border-radius: 5px;
}

.indicator-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.indicator-item.active {
  background: rgba(199, 0, 0, 0.2);
}

.indicator-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  margin-bottom: 5px;
  transition: all 0.3s ease;
}

.indicator-item.active .indicator-dot {
  background: #FFD700;
  transform: scale(1.3);
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.7);
}

.indicator-label {
  font-size: 12px;
  opacity: 0.8;
  max-width: 80px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 缩略图导航 */
/* thumbnails removed from UI */

/* thumbnail styles removed */

/* thumbnail styles removed */

.thumbnail-overlay {
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(199, 0, 0, 0.8);
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

/* Slide detail UI removed — detail-related styles were removed */

/* 底部样式 */
.carousel-footer {
  background: rgba(0, 0, 0, 0.7) !important;
  height: 60px !important;
  padding: 0 30px !important;
  border-top: 1px solid rgba(199, 0, 0, 0.3) !important;
  position: relative;
  z-index: 10;
}

.footer-content {
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left, .footer-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

:deep(.carousel-footer .el-text) {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

:deep(.carousel-footer .el-icon) {
  color: #FFD700;
}

/* 动画效果 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.5s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .carousel-content {
    height: 400px;
  }
  
  .slide-title {
    font-size: 20px;
  }
}

@media (max-width: 768px) {
  .carousel-content {
    height: 300px;
  }
  
  .carousel-header {
    padding: 0 15px;
    flex-direction: column;
    height: auto;
    padding: 15px;
    gap: 15px;
  }
  
  .header-text h1 {
    font-size: 18px;
  }
  
  .control-buttons {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .speed-control {
    width: 100%;
  }
  
  .slide-indicators {
    gap: 10px;
  }
  
  .indicator-label {
    display: none;
  }
}

@media (max-width: 576px) {
  .carousel-content {
    height: 250px;
  }
  
  .slide-overlay {
    padding: 15px;
  }
  
  .slide-title {
    font-size: 16px;
  }
  
  .nav-btn {
    width: 40px;
    height: 40px;
  }
  
  .thumbnail-item {
    width: 80px;
    height: 60px;
  }
}
</style>
