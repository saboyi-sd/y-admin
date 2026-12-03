<!-- src/components/Layout.vue -->
<template>
    <el-container style="height: 100vh;">
      <!-- 侧边栏 -->
      <el-aside 
        :width="sidebarOpen ? '200px' : '64px'"
        style="transition: width 0.3s ease; overflow: hidden;"
      >
        <!-- 侧边栏顶部固定标题 -->
        <div class="sidebar-header" :class="{ 'collapsed': !sidebarOpen }">
          <div class="logo">
            <el-icon><Monitor /></el-icon>
          </div>
          <span class="title" v-show="sidebarOpen">制丝车间</span>
        </div>
  
        <!-- 菜单组件 -->
        <SidebarMenu :collapse="!sidebarOpen" />
      </el-aside>
  
      <!-- 主内容区域 -->
      <el-container>
        <!-- 顶部操作栏 -->
        <el-header style="padding: 0; height: auto;">
          <div class="top-bar">
            <!-- 📱 汉堡菜单按钮 -->
            <el-button size="small" @click="toggleSidebar" style="margin-right: 16px;">
              <el-icon v-if="sidebarOpen"><Expand /></el-icon>
              <el-icon v-else><Fold /></el-icon>
            </el-button>
            
            <!-- 🏷️ 面包屑 -->
            <el-breadcrumb separator="/" class="breadcrumb">
              <el-breadcrumb-item
                v-for="(item, index) in breadcrumbList"
                :key="index"
                :to="item.path"
              >
                {{ item.title }}
              </el-breadcrumb-item>
            </el-breadcrumb>
  
            <!-- 🔧 右侧操作区（用户、通知等） -->
            <div class="actions">
              <el-badge :value="3" style="margin-right: 12px;">
                <el-icon><Bell /></el-icon>
              </el-badge>
              <el-dropdown trigger="click">
                <span class="user-info">
                  <el-icon><User /></el-icon>
                  <span style="margin-left: 6px;">{{ username }}</span>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>个人中心</el-dropdown-item>
                    <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
  
          <!-- 🏷️ 标签页 -->
          <el-tabs v-model="activeTab" type="card" closable @tab-remove="removeTab" @tab-change="switchTab">
            <el-tab-pane
              v-for="tab in visitedTabs"
              :key="tab.fullPath"
              :name="tab.fullPath"
              :label="tab.title"
            />
          </el-tabs>
        </el-header>
  
        <!-- 📄 内容区 -->
        <el-main style="padding: 0;">
          <div class="main-content">
            <router-view />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </template>
  
  <script setup>
  import { ref, computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import SidebarMenu from './SidebarMenu.vue'
  
  const sidebarOpen = ref(true)
  
  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  const username = JSON.parse(localStorage.getItem('userInfo')).username
  
  const route = useRoute()
  const router = useRouter()
  
  // 面包屑生成
  const breadcrumbList = computed(() => {
    const matched = route.matched.filter(item => item.meta && item.meta.title)
    return matched.map(item => ({
      title: item.meta.title,
      path: item.redirect || item.path
    }))
  })
  
  // 动态标签页
  const visitedTabs = ref([])
  const activeTab = ref('')
  const cachedViews = computed(() => visitedTabs.value.map(tab => tab.name))
  
  watch(
    () => route.fullPath,
    (newPath) => {
      activeTab.value = newPath
      if (route.meta.title) {
        addVisitedView(route)
      }
    },
    { immediate: true }
  )
  
  function addVisitedView(route) {
    if (visitedTabs.value.some(tab => tab.fullPath === route.fullPath)) return
    visitedTabs.value.push({
      fullPath: route.fullPath,
      path: route.path,
      name: route.name,
      title: route.meta.title || route.name
    })
  }
  
  function removeTab(targetName) {
    const tabs = visitedTabs.value
    let activeTabValue = activeTab.value
  
    if (activeTabValue === targetName) {
      const nextTab = tabs.find(tab => tab.fullPath !== targetName)
      activeTabValue = nextTab?.fullPath || '/home'
    }
  
    visitedTabs.value = tabs.filter(tab => tab.fullPath !== targetName)
    activeTab.value = activeTabValue
    router.push(activeTabValue)
  }
  
  function switchTab(tabName) {
    if (route.fullPath !== tabName) {
      router.push(tabName)
    }
  }
  
  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/login')
  }
  </script>
  
  <style scoped>
  /* 样式保持不变 */
  .sidebar-header {
    display: flex;
    align-items: center;
    height: 60px;
    padding: 0 20px;
    background-color: #001529;
    color: white;
    border-bottom: 1px solid #333;
    transition: all 0.3s ease;
  }
  
  .sidebar-header.collapsed {
    padding: 0 18px;
    justify-content: center;
  }
  
  .logo {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
  }
  
  .logo .el-icon {
    font-size: 24px;
    color: #1890ff;
  }
  
  .title {
    font-size: 18px;
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
  }
  
  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    height: 50px;
    background-color: #fff;
    border-bottom: 1px solid #eee;
  }
  
  .breadcrumb {
    flex: 1;
    margin: 0 20px;
    font-size: 14px;
  }
  
  .actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .user-info {
    display: flex;
    align-items: center;
    cursor: pointer;
  }
  
  .main-content {
    padding: 16px;
    height: 100%;
    overflow: auto;
  }
  
  /* 侧边栏整体样式 */
  :deep(.el-aside) {
    background-color: #fff;
    box-shadow: 2px 0 6px rgba(0, 0, 0, 0.1);
  }
  </style>
