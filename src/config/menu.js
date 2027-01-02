export const menuConfig = [
    {
      path: '/home',
      name: 'Home',
      meta: { title: '首页', icon: 'HomeFilled' }
    },
    {
      path: '/databoard',
      name: 'Databoard',
      meta: { title: '数据展示', icon: 'DataAnalysis' }
    },
    {
      path: '/notice/promotions',
      name: 'PromotionManagement',
      meta: { title: '宣传信息', icon: 'Notification', contentManagerOnly: true }
    },
    {
      path: '/pptCarousel',
      name: 'PptCarousel',
      meta: { title: '党业融合', icon: 'DataAnalysis' }
    },
    {
      path: '/table',
      name: 'Table',
      meta: { title: '生产管理', icon: 'Histogram' },
      children: [
        {
          path: '/table/inventory',
          name: 'TableInventory',
          meta: { title: '膨化烟丝管理', icon: 'Odometer' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/table/dottle',
          name: 'Dottle',
          meta: { title: '残烟丝管理', icon: 'Aim' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/table/return-tobacco',
          name: 'ReturnTobaccoManagement',
          meta: { title: '回退烟丝管理', icon: 'Files' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/table/box-skin',
          name: 'BoxSkinManagement',
          meta: { title: '箱皮管理', icon: 'Box' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/table/production',
          name: 'ProductionManagement',
          meta: { title: '工艺标准管理', icon: 'Tools' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/table/work-order',
          name: 'WorkOrderManagement',
          meta: { title: '工单管理', icon: 'Tickets' }
        },
      ]
    },
    {
      path: 'system',
      name: 'System',
      meta: { title: '权限管理', icon: 'Lock' },
      children: [
        {
          path: '/system/user',
          name: 'SystemUser',
          meta: { title: '用户管理', icon: 'UserFilled' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/system/tobacco-grade',
          name: 'TobaccoGradeManagement',
          meta: { title: '牌号管理', icon: 'CollectionTag' }
        },
        {
          path: '/system/shift',
          name: 'Shift',
          meta: { title: '班级排班', icon: 'Refresh' }
        },
        {
          path: '/system/verification-role',
          name: 'VerificationRole',
          meta: { title: '验证角色范围', icon: 'Checked' }
        },
        {
          path: '/system/attendance',
          name: 'Attendance',
          meta: { title: '考勤管理', icon: 'Clock' },
          children: [
            {
              path: '/system/attendance/main',
              name: 'AttendanceMain',
              meta: { title: '考勤主页', icon: 'House' }
            },
            {
              path: '/system/attendance/day',
              name: 'AttendanceDay',
              meta: { title: '考勤日管理', icon: 'Clock' }
            },
            {
              path: '/system/attendance/matrix',
              name: 'AttendanceMatrix',
              meta: { title: '考勤修改表', icon: 'Grid' }
            },
            {
              path: '/system/attendance/events',
              name: 'AttendanceEventDetail',
              meta: { title: '延点离岗明细', icon: 'Tickets' }
            },
            {
              path: '/system/attendance/overview',
              name: 'AttendanceOverview',
              meta: { title: '考勤汇总', icon: 'DataAnalysis' }
            },
            {
              path: '/system/attendance/settings',
              name: 'LeaveApproval',
              meta: { title: '请假审批', icon: 'DocumentChecked' }
            }
          ]
        }
      ]
    },
    {
      path: '/six',
      name: 'Six',
      meta: { title: '6s管理', icon: 'Compass' },
      children: [
        {
          path: '/six/sixs',
          name: 'Sixs',
          meta: { title: '6s现场管理', icon: 'Aim' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/six/sixs-show',
          name: 'Sixs-show',
          meta: { title: '6s每日数据', icon: 'PieChart' } // 如果子菜单不需要图标，可以空着
        },
                {
          path: '/six/assessmentIndex',
          name: 'AssessmentIndex',
          meta: { title: '考核管理', icon: 'PieChart' } // 如果子菜单不需要图标，可以空着
        }
      ]
    },
    {
      path: '/learning',
      name: 'Learn',
      meta: { title: '学习管理', icon: 'Compass' },
      children: [
        {
          path: '/learning/resource',
          name: 'Resource',
          meta: { title: '学习内容管理', icon: 'Aim' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/learning/stat',
          name: 'Stat',
          meta: { title: '学习统计', icon: 'PieChart' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/learning/question',
          name: 'Question',
          meta: { title: '题库管理', icon: 'Notebook' } // 如果子菜单不需要图标，可以空着
        },
        {
          path: '/learning/paper',
          name: 'Paper',
          meta: { title: '试卷管理', icon: 'Document' } // 如果子菜单不需要图标，可以空着
        }
      ]
    }
  ]
