<template>
  <el-card>
    <el-row :gutter="16">
      <el-col :span="8">
        <el-statistic title="学习总人数" :value="120" />
      </el-col>
      <el-col :span="8">
        <el-statistic title="学习总次数" :value="560" />
      </el-col>
      <el-col :span="8">
        <el-statistic title="总学习时长(小时)" :value="86.5" />
      </el-col>
    </el-row>

    <el-divider />

    <el-table :data="list">
      <el-table-column prop="title" label="学习内容" />
      <el-table-column prop="studyCount" label="学习次数" />
      <el-table-column prop="totalDuration" label="总时长(min)" />
    </el-table>
  </el-card>
</template>

<script setup>
import { ref } from 'vue'
const list = ref([])
</script>
