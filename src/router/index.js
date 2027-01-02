import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/login/Login.vue'
import Layout from '@/components/Layout.vue'
import Home from '@/views/Home.vue'
import { canManageContent } from '@/utils/auth'

// 动态导入页面组件（按需加载）
const UserManagement = () => import('@/views/system/UserManagement.vue')
const TobaccoGradeManagement = () => import('@/views/system/TobaccoGradeManagement.vue')
const TobaccoInventory = () => import('@/views/table/TobaccoInventory.vue')
const Dottle = () => import('@/views/table/Dottle.vue')
const ReturnTobacco = () => import('@/views/table/ReturnTobacco.vue')
const BoxSkinManagement = () => import('@/views/table/BoxSkinManagement.vue')
const ProductionManagement = () => import('@/views/table/ProductionManagement.vue')
const WorkOrderManagement = () => import('@/views/table/WorkOrderManagement.vue')
const DataBoard = () => import('@/views/databoard/DataBoard.vue') // 新增数据大屏组件
const PptCarousel = () => import('@/views/databoard/PptCarousel.vue') // 新增数据大屏组件
const ShiftSchedule = () => import('@/views/system/ShiftSchedule.vue')
const AssessmentIndex = () => import('@/views/assessment/AssessmentIndex.vue')
const ProcessAssessment = () => import('@/views/assessment/ProcessAssessment.vue')
const SiteAssessment = () => import('@/views/assessment/SiteAssessment.vue')

const ProcessRule = () => import('@/views/assessment/ProcessRule.vue')
const Sixs = () => import('@/views/sixs/Sixs.vue')
const Show = () => import('@/views/sixs/sixs-show.vue')
const AttendanceDay = () => import('@/views/system/AttendanceDay.vue')
const AttendanceMatrix = () => import('@/views/system/AttendanceMatrix.vue')
const AttendanceEventDetail = () => import('@/views/system/AttendanceEventDetail.vue')
const AttendanceMain = () => import('@/views/system/AttendanceMain.vue')
const AttendanceOverview = () => import('@/views/system/AttendanceOverview.vue')
const LeaveApproval = () => import('@/views/system/LeaveApproval.vue')
const VerificationRole = () => import('@/views/system/VerificationRole.vue')
const PromotionManagement = () => import('@/views/notice/PromotionManagement.vue')
// 导入其他页面组件...

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/databoard', // 数据大屏独立路由
    name: 'DataBoard',
    component: DataBoard,
    meta: {
      title: '数据大屏',
      requiresAuth: true,
      fullScreen: true // 添加全屏标识
    }
  },
  {
    path: '/pptCarousel', // 数据大屏独立路由
    name: 'PptCarousel',
    component: PptCarousel,
    meta: {
      title: '组织建设',
      requiresAuth: true,
      fullScreen: true // 添加全屏标识
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: Home,
        meta: {
          title: '首页',
          requiresAuth: true
        }
      },
      {
        path: '/notice/promotions',
        name: 'PromotionManagement',
        component: PromotionManagement,
        meta: {
          title: '宣传信息',
          requiresAuth: true,
          contentManagerOnly: true
        }
      },
      {
        path: '/system/user',
        name: 'SystemUser',
        component: UserManagement,
        meta: {
          title: '用户管理',
          requiresAuth: true
        },
      },
      {
        path: '/system/tobacco-grade',
        name: 'TobaccoGradeManagement',
        component: TobaccoGradeManagement,
        meta: {
          title: '牌号管理',
          requiresAuth: true
        }
      },
      {
        path: '/system/shift',
        name: 'shift',
        component: ShiftSchedule,
        meta: {
          title: '班级排班',
          requiresAuth: true
        }
      },
      {
        path: '/system/verification-role',
        name: 'VerificationRole',
        component: VerificationRole,
        meta: {
          title: '验证角色范围',
          requiresAuth: true
        }
      },
      {
        path: '/system/attendance',
        name: 'Attendance',
        redirect: '/system/attendance/main',
        meta: {
          title: '考勤管理',
          requiresAuth: true
        },
        children: [
          {
            path: '/system/attendance/main',
            name: 'AttendanceMain',
            component: AttendanceMain,
            meta: {
              title: '考勤主页',
              requiresAuth: true
            }
          },
          {
            path: '/system/attendance/day',
            name: 'AttendanceDay',
            component: AttendanceDay,
            meta: {
              title: '考勤日管理',
              requiresAuth: true
            }
          },
          {
            path: '/system/attendance/matrix',
            name: 'AttendanceMatrix',
            component: AttendanceMatrix,
            meta: {
              title: '考勤修改表',
              requiresAuth: true
            }
          },
          {
            path: '/system/attendance/events',
            name: 'AttendanceEventDetail',
            component: AttendanceEventDetail,
            meta: {
              title: '延点离岗明细',
              requiresAuth: true
            }
          },
          {
            path: '/system/attendance/overview',
            name: 'AttendanceOverview',
            component: AttendanceOverview,
            meta: {
              title: '考勤汇总',
              requiresAuth: true
            }
          },
          {
            path: '/system/attendance/settings',
            name: 'LeaveApproval',
            component: LeaveApproval,
            meta: {
              title: '请假审批',
              requiresAuth: true
            }
          }
        ]
      },
      
      {
        path: '/table',
        name: 'TableUser',
        meta: {
          title: '烟丝管理',
          requiresAuth: true
        },
        children:[
          {
            path: '/table/inventory',
            name: 'TableInventory',
            component: TobaccoInventory,
            meta: {
              title: '膨化烟丝管理',
              requiresAuth: true
            }
          },
          {
            path: '/table/dottle',
            name: 'Dottle',
            component: Dottle,
            meta: {
              title: '残烟丝管理',
              requiresAuth: true
            }
          },
          {
            path: '/table/return-tobacco',
            name: 'ReturnTobaccoManagement',
            component: ReturnTobacco,
            meta: {
              title: '回退烟丝管理',
              requiresAuth: true
            }
          },
          {
            path: '/table/box-skin',
            name: 'BoxSkinManagement',
            component: BoxSkinManagement,
            meta: {
              title: '箱皮管理',
              requiresAuth: true
            }
          },
          {
            path: '/table/production',
            name: 'ProductionManagement',
            component: ProductionManagement,
            meta: {
              title: '生产管理',
              requiresAuth: true
            }
          },
      {
        path: '/table/work-order',
        name: 'WorkOrderManagement',
        component: WorkOrderManagement,
        meta: {
          title: '工单管理',
          requiresAuth: true
        }
      },
        ]
      },
      {
        path: '/six',
        name: 'Show',
        meta: {
          title: '6s管理',
          requiresAuth: true
        },
        children:[
          {
            path: '/six/sixs',
            name: 'Sixs',
            component: Sixs,
            meta: {
              title: '6s现场管理',
              requiresAuth: true
            }
          },
          {
            path: '/six/sixs-show',
            name: 'Sixs-show',
            component: Show,
            meta: {
              title: '6s数据管理',
              requiresAuth: true
            }
          },
          {
            path: '/six/assessmentIndex',
            name: 'AssessmentIndex',
            component: AssessmentIndex,
            meta: {
              title: '考核管理',
              requiresAuth: true
            },
          }          
        ]
      },
      {
        path: '/assessment/process',
        name: 'ProcessAssessment',
        component: ProcessAssessment,
        meta: {
          title: '工艺考核',
          requiresAuth: true
        }
      },
      {
        path: '/assessment/processRule',
        name: 'ProcessRule',
        component: ProcessRule,
        meta: {
          title: '修改规则',
          requiresAuth: true
        }
      },
      {
        path: '/assessment/site',
        name: 'SiteAssessment',
        component: SiteAssessment,
        meta: {
          title: '现场考核',
          requiresAuth: true
        }
      },
      {
        path: '/learning',
        name: 'Learning',
        children: [
          {
            path: 'resource',
            component: () => import('@/views/study/resource.vue'),
            meta: { title: '学习内容管理' }
          },
          {
            path: 'stat',
            component: () => import('@/views/study/stat.vue'),
            meta: { title: '学习统计' }
          },
          {
            path: 'question',
            component: () => import('@/views/exam/question.vue'),
            meta: { title: '题库管理' }
          },
          {
            path: 'paper',
            component: () => import('@/views/exam/paper.vue'),
            meta: { title: '试卷管理' }
          }
          ]
        }

    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.meta.contentManagerOnly && !canManageContent()) {
    next('/home')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router
