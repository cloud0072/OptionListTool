import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/guide'
    },
    {
      path: '/guide',
      name: 'OptionGuide',
      component: () => import('@/views/OptionGuide.vue'),
      meta: {
        title: '期权指南'
      }
    },
    {
      path: '/list',
      name: 'OptionList', 
      component: () => import('@/views/OptionList.vue'),
      meta: {
        title: '期权列表'
      }
    },
    {
      path: '/combination',
      name: 'OptionCombination',
      component: () => import('@/views/OptionCombination.vue'),
      meta: {
        title: '期权组合'
      }
    },
    {
      path: '/volatility',
      name: 'VolatilityAnalysis',
      component: () => import('@/views/VolatilityAnalysis.vue'),
      meta: {
        title: '波动率分析'
      }
    }
  ]
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - Vue期权分析系统`
  }
  next()
})

export default router 