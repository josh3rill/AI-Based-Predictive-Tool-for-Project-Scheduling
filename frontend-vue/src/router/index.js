import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/services/auth'
import Login from '@/views/Login.vue'
import Dashboard from '@/views/Dashboard.vue'
import ProjectList from '@/views/ProjectList.vue'
import PredictDuration from '@/views/PredictDuration.vue'
import RiskAssessment from '@/views/RiskAssessment.vue'
import ResourceOptimizer from '@/views/ResourceOptimizer.vue'
import UploadTrain from '@/views/UploadTrain.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/projects',
    name: 'ProjectList',
    component: ProjectList,
    meta: { requiresAuth: true }
  },
  {
    path: '/predict',
    name: 'PredictDuration',
    component: PredictDuration,
    meta: { requiresAuth: true }
  },
  {
    path: '/risk',
    name: 'RiskAssessment',
    component: RiskAssessment,
    meta: { requiresAuth: true }
  },
  {
    path: '/optimize',
    name: 'ResourceOptimizer',
    component: ResourceOptimizer,
    meta: { requiresAuth: true }
  },
  {
    path: '/upload',
    name: 'UploadTrain',
    component: UploadTrain,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Authentication helper function
function isAuthenticated() {
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user')
  return !!(token && user)
}

// Navigation guards
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest)
  const authenticated = isAuthenticated()

  if (requiresAuth && !authenticated) {
    // Protected route requires authentication
    next('/login')
  } else if (requiresGuest && authenticated) {
    // Guest route (login) when already authenticated
    next('/dashboard')
  } else {
    // Allow navigation
    next()
  }
})

export default router