/**
 * 认证模块路由
 */
export default [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/Register.vue'),
    meta: {
      title: '注册',
      requiresAuth: false
    }
  },
  {
    path: '/cas-callback',
    name: 'CasCallback',
    component: () => import('@/views/auth/CasCallback.vue'),
    meta: {
      title: 'CAS登录回调',
      requiresAuth: false
    }
  }
]
