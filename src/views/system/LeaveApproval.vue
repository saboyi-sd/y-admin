<template>
  <div class="leave-approval-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>请假审批管理</span>
          <el-button type="primary" @click="refreshList">刷新</el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-section">
        <el-form :inline="true" :model="filterForm" class="filter-form">
          <el-form-item label="申请状态">
            <el-select v-model="filterForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="审批中" value="APPLYING"></el-option>
              <el-option label="已通过" value="APPROVED"></el-option>
              <el-option label="已拒绝" value="REJECTED"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="请假类型">
            <el-select v-model="filterForm.leaveType" placeholder="请选择类型" clearable style="width: 120px">
              <el-option label="事假" value="事假"></el-option>
              <el-option label="病假" value="病假"></el-option>
              <el-option label="年假" value="年假"></el-option>
              <el-option label="调休" value="调休"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="申请人">
            <el-input v-model="filterForm.username" placeholder="请输入申请人姓名" clearable style="width: 120px"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 请假申请列表 -->
      <el-table :data="leaveList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="userName" label="申请人" width="120"></el-table-column>
        <el-table-column prop="groupName" label="班组" width="120"></el-table-column>
        <el-table-column prop="leaveType" label="请假类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.leaveType)">
              {{ getTypeText(scope.row.leaveType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="班次" width="90">
          <template #default="scope">
            {{ getShiftText(scope.row.leaveShiftType) }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注说明" show-overflow-tooltip></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getRowStatusTagType(scope.row)">
              {{ getRowStatusText(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="360" fixed="right" align="center">
          <template #default="scope">
            <div class="row-actions">
              <el-button
                v-if="canApproveRow(scope.row)"
                size="small"
                type="success"
                @click="handleApprove(scope.row, 'APPROVED')"
              >
                通过
              </el-button>
              <el-button
                v-if="canApproveRow(scope.row)"
                size="small"
                type="danger"
                @click="handleApprove(scope.row, 'REJECTED')"
              >
                拒绝
              </el-button>
              <el-button size="small" @click="handleViewDetail(scope.row)">详情</el-button>
              <el-button
                size="small"
                type="primary"
                class="print-word-button"
                @click="handlePrintWord(scope.row)"
              >
                打印Word
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 审批对话框 -->
    <el-dialog v-model="approveDialogVisible" title="审批请假申请" width="500px">
      <div class="approve-dialog-content">
        <div class="leave-info">
          <p><strong>申请人：</strong>{{ currentLeave?.userName }}</p>
          <p><strong>所在班组：</strong>{{ currentLeave?.groupName }}</p>
          <p><strong>请假类型：</strong>{{ getTypeText(currentLeave?.leaveType) }}</p>
          <p><strong>时间：</strong>{{ formatDate(currentLeave?.startTime) }} 至 {{ formatDate(currentLeave?.endTime) }}</p>
          <p><strong>备注说明：</strong>{{ currentLeave?.remark }}</p>
        </div>
        <el-form :model="approveForm" label-width="80px">
          <el-form-item label="审批意见">
            <el-input
              v-model="approveForm.comment"
              type="textarea"
              :rows="3"
              placeholder="请输入审批意见"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="approveDialogVisible = false">取消</el-button>
          <el-button
            type="danger"
            @click="confirmApprove('REJECTED')"
            :loading="approving"
          >
            拒绝
          </el-button>
          <el-button
            type="primary"
            @click="confirmApprove('APPROVED')"
            :loading="approving"
          >
            通过
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="请假申请详情" width="600px">
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请人">{{ currentLeave?.userName }}</el-descriptions-item>
          <el-descriptions-item label="所在班组">{{ currentLeave?.groupName }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDate(currentLeave?.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="请假类型">{{ getTypeText(currentLeave?.leaveType) }}</el-descriptions-item>
          <el-descriptions-item label="请假班次">
            {{ getShiftText(currentLeave?.leaveShiftType) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentLeave?.status)">
              {{ getStatusText(currentLeave?.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ formatDate(currentLeave?.startTime) }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ formatDate(currentLeave?.endTime) }}</el-descriptions-item>
          <el-descriptions-item label="审批人" v-if="currentLeave?.approverName">{{ currentLeave?.approverName }}</el-descriptions-item>
          <el-descriptions-item label="审批时间" v-if="currentLeave?.approveTime">{{ formatDate(currentLeave?.approveTime) }}</el-descriptions-item>
          <el-descriptions-item label="审批意见" v-if="currentLeave?.comment" :span="2">{{ currentLeave?.comment }}</el-descriptions-item>
          <el-descriptions-item label="备注说明" :span="2">{{ currentLeave?.remark }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  approveDeptLeave,
  approveGroupLeave,
  downloadLeaveWord,
  getLeaveApplications
} from '@/api/attendance/leave'

export default {
  name: 'LeaveApproval',
  setup() {
    const leaveList = ref([])
    const loading = ref(false)
    const currentPage = ref(1)
    const pageSize = ref(10)
    const total = ref(0)

    const filterForm = ref({
      status: '',
      leaveType: '',
      username: '',
      role: '',
      groupName: '',
      approveRole: ''
    })

    const approveDialogVisible = ref(false)
    const detailDialogVisible = ref(false)
    const currentLeave = ref(null)
    const approveForm = ref({
      comment: ''
    })
    const approving = ref(false)
    const currentUser = JSON.parse(localStorage.getItem('userInfo') || '{}')
    const managementApprover = ['主任', '副主任', '管理员'].includes(
      currentUser.groupRole || ''
    )
    const groupApprover = !managementApprover && ['班长', '副班长'].includes(
      currentUser.classRole || currentUser.mangerName
    )

    // 获取请假申请列表
    const fetchLeaveList = async () => {
      loading.value = true
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))
        if (groupApprover) {
          filterForm.value.role = 'GROUP'
          filterForm.value.groupName = userInfo.className
        } else {
          filterForm.value.approveRole = 'DEPT'
        }
        const params = {
          pageNum: currentPage.value,
          pageSize: pageSize.value,
          ...filterForm.value
        }
        const response = await getLeaveApplications(params)
        leaveList.value = response.data.list || []
        total.value = response.data.total || 0
      } catch (error) {
        console.error('获取请假申请列表失败:', error)
        ElMessage.error('获取请假申请列表失败')
      } finally {
        loading.value = false
      }
    }

    // 搜索
    const handleSearch = () => {
      currentPage.value = 1
      fetchLeaveList()
    }

    // 重置
    const handleReset = () => {
      filterForm.value = {
        status: '',
        leaveType: '',
        username: ''
      }
      handleSearch()
    }

    // 刷新
    const refreshList = () => {
      fetchLeaveList()
    }

    // 分页大小改变
    const handleSizeChange = (val) => {
      pageSize.value = val
      fetchLeaveList()
    }

    // 当前页改变
    const handleCurrentChange = (val) => {
      currentPage.value = val
      fetchLeaveList()
    }

    // 审批
    const handleApprove = (row, status) => {
      currentLeave.value = row
      approveForm.value.comment = ''
      approveDialogVisible.value = true
    }

    // 确认审批
    const confirmApprove = async (status) => {
      approving.value = true
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))
        const groupApprover = ['班长', '副班长'].includes(userInfo.classRole || userInfo.mangerName)
        const payload = {
          approveStatus: status,
          approveOpinion: approveForm.value.comment
        }
        if (groupApprover) {
          await approveGroupLeave(currentLeave.value.id, payload)
        } else {
          await approveDeptLeave(currentLeave.value.id, payload)
        }
        ElMessage.success(status === 'APPROVED' ? '审批通过' : '审批拒绝')
        approveDialogVisible.value = false
        fetchLeaveList()
      } catch (error) {
        console.error('审批失败:', error)
        ElMessage.error('审批失败')
      } finally {
        approving.value = false
      }
    }

    // 查看详情
    const handleViewDetail = (row) => {
      currentLeave.value = row
      detailDialogVisible.value = true
    }

    const handlePrintWord = async (row) => {
      try {
        const response = await downloadLeaveWord(row.id)
        const blob = new Blob([response.data], {
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `员工请假单_${row.userName}_${String(row.startTime).slice(0, 10)}.docx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        ElMessage.success('请假单已生成')
      } catch (error) {
        // 通用请求错误已由 request.js 统一提示。
      }
    }

    const canApproveRow = (row) => {
      if (row.status !== 'APPLYING') return false
      if (groupApprover) {
        return row.groupApproveStatus === 'PENDING'
      }
      return row.groupApproveStatus === 'APPROVED'
        && row.deptApproveStatus === 'PENDING'
    }

    // 格式化日期
    const formatDate = (date) => {
      if (!date) return ''
      return new Date(date).toLocaleString('zh-CN')
    }

    // 获取类型文本
    const getTypeText = (type) => {
      const typeMap = {
        'personal': '事假',
        'sick': '病假',
        'annual': '年假',
        'compensatory': '调休',
        'paternity': '护理假',
        'gongshang': '工伤假',
        'tanqin': '探亲假',
        'other': '其他'
      }
      return typeMap[type] || type
    }

    // 获取类型标签类型
    const getTypeTagType = (type) => {
      const typeMap = {
        'personal': '',
        'sick': 'warning',
        'annual': 'success',
        'compensatory': 'info'
      }
      return typeMap[type] || ''
    }

    const getShiftText = (shiftType) => {
      const shiftMap = {
        DAY: '白班',
        MID: '中班',
        NIGHT: '夜班'
      }
      return shiftMap[shiftType] || '-'
    }

    // 获取状态文本
    const getStatusText = (status) => {
      const statusMap = {
        'APPLYING': '待审批',
        'APPROVED': '已通过',
        'REJECTED': '已拒绝',
        'DRAFT': '草稿',
        'CANCELLED': '已取消'
      }
      return statusMap[status] || status
    }

    const getRowStatusText = (row) => {
      if (row.status === 'APPLYING') {
        if (row.groupApproveStatus === 'APPROVED' && row.deptApproveStatus === 'PENDING') {
          return '主任待审批'
        }
        if (row.groupApproveStatus === 'PENDING') {
          return '班长待审批'
        }
      }
      return getStatusText(row.status)
    }

    // 获取状态标签类型
    const getStatusTagType = (status) => {
      const statusMap = {
        'APPLYING': 'warning',
        'APPROVED': 'success',
        'REJECTED': 'danger',
        'DRAFT': 'info',
        'CANCELLED': 'info'
      }
      return statusMap[status] || ''
    }

    const getRowStatusTagType = (row) => {
      if (row.status === 'APPLYING') {
        return 'warning'
      }
      return getStatusTagType(row.status)
    }

    onMounted(() => {
      fetchLeaveList()
    })

    return {
      leaveList,
      loading,
      currentPage,
      pageSize,
      total,
      filterForm,
      approveDialogVisible,
      detailDialogVisible,
      currentLeave,
      approveForm,
      approving,
      handleSearch,
      handleReset,
      refreshList,
      handleSizeChange,
      handleCurrentChange,
      handleApprove,
      confirmApprove,
      handleViewDetail,
      handlePrintWord,
      canApproveRow,
      formatDate,
      getTypeText,
      getShiftText,
      getTypeTagType,
      getStatusText,
      getRowStatusText,
      getStatusTagType,
      getRowStatusTagType
    }
  }
}
</script>

<style scoped>
.leave-approval-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination-section {
  margin-top: 20px;
  text-align: center;
}

.approve-dialog-content {
  padding: 20px 0;
}

.leave-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.leave-info p {
  margin: 5px 0;
}

.detail-content {
  padding: 20px 0;
}

.print-word-button {
  min-width: 82px;
  color: #fff !important;
  background-color: #409eff !important;
  border-color: #409eff !important;
}

.print-word-button :deep(span) {
  color: #fff !important;
}

.row-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.row-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
</style>
