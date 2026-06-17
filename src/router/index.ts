import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../layout/Index.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: Layout,
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/Dashboard.vue'),
          meta: { title: '数据看板' },
        },
        {
          path: 'private-classes',
          name: 'PrivateClasses',
          component: () => import('../views/PrivateClasses.vue'),
          meta: { title: '私教排课' },
        },
        {
          path: 'private-classes/:id',
          name: 'PrivateClassDetail',
          component: () => import('../views/PrivateClassDetail.vue'),
          meta: { title: '私教课详情' },
        },
        {
          path: 'equipment',
          name: 'Equipment',
          component: () => import('../views/Equipment.vue'),
          meta: { title: '器械管理' },
        },
        {
          path: 'equipment/:id',
          name: 'EquipmentDetail',
          component: () => import('../views/EquipmentDetail.vue'),
          meta: { title: '器械详情' },
        },
        {
          path: 'maintenance',
          name: 'Maintenance',
          component: () => import('../views/Maintenance.vue'),
          meta: { title: '维护记录' },
        },
        {
          path: 'courses',
          name: 'Courses',
          component: () => import('../views/Courses.vue'),
          meta: { title: '课程运营' },
        },
        {
          path: 'courses/:id',
          name: 'CourseDetail',
          component: () => import('../views/CourseDetail.vue'),
          meta: { title: '课程详情' },
        },
        {
          path: 'statistics',
          name: 'Statistics',
          component: () => import('../views/Statistics.vue'),
          meta: { title: '数据统计' },
        },
      ],
    },
  ],
})

export default router
