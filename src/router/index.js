import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/register.vue'),
    },
    {
      path: '/',
      name: 'layout',
      component: () => import('../views/Layout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/Dashboard.vue'),
        },
        {
          path: 'inbox',
          name: 'inbox',
          component: () => import('../views/Inbox.vue'),
        },
        {
          path: 'monitoringEmail',
          name: 'monitoringEmail',
          component: () => import('../views/emailSetting/MonitoringEmail.vue'),
        },
        {
          path: 'filterRules',
          name: 'filterRules',
          component: () => import('../views/emailSetting/FilterRules.vue'),
        },
        {
          path: 'queryUser',
          name: 'queryUser',
          component: () => import('../views/emailSetting/QueryUser.vue'),
        },
        {
          path: 'userSetting',
          name: 'userSetting',
          component: () => import('../views/UserSetting.vue'),
          meta: { title: '个人设置' },
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  // 定义不需要 token 也能访问的公开页面
  const publicPages = ['/login', '/register']
  const authRequired = !publicPages.includes(to.path)
  const token = localStorage.getItem('token')

  // 如果需要验证且没有 token，强制跳转到登录页
  if (authRequired && !token) {
    return next('/login')
  }

  next()
})

export default router
