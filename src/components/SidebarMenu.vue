<template>
    <el-menu 
      :default-active="activeMenu" 
      router
      :collapse="collapse"
      :collapse-transition="false"
      class="sidebar-menu"
    >
      <template v-for="item in visibleMenuConfig" :key="item.path">
        <!-- 没有子菜单 -->
        <el-menu-item 
          v-if="!item.children || item.children.length === 0"
          :index="item.path"
        >
          <el-icon>
            <component :is="item.meta.icon" />
          </el-icon>
          <template #title>
            <span>{{ item.meta.title }}</span>
          </template>
        </el-menu-item>
        
        <!-- 有子菜单 -->
        <el-sub-menu 
          v-else
          :index="item.path"
        >
          <template #title>
            <el-icon>
              <component :is="item.meta.icon" />
            </el-icon>
            <span>{{ item.meta.title }}</span>
          </template>
          
          <el-menu-item
            v-for="child in item.children"
            :key="child.path"
            :index="child.path"
          >
            <el-icon>
              <component :is="child.meta.icon" />
            </el-icon>
            <template #title>
              <span>{{ child.meta.title }}</span>
            </template>
          </el-menu-item>
        </el-sub-menu>
      </template>
    </el-menu>
  </template>
  
  <script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { menuConfig } from '@/config/menu'
  import { canManageContent } from '@/utils/auth'

  
  defineProps({
    collapse: {
      type: Boolean,
      default: false
    }
  })
  
  const route = useRoute()
  const visibleMenuConfig = computed(() => menuConfig.filter(item =>
    !item.meta?.contentManagerOnly || canManageContent()
  ))
  
  // 计算当前激活的菜单
  const activeMenu = computed(() => {
    const { path } = route
    return path
  })
  </script>
  
  <style scoped>
  .sidebar-menu {
    border: none;
  }
  
  .sidebar-menu:not(.el-menu--collapse) {
    width: 200px;
  }
  </style>
