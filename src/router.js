import { createRouter, createWebHistory } from 'vue-router'
import UserListPage from './components/UserListPage.vue'
import UserInsights from './components/UserInsights.vue'
import WorkingTimes from './components/WorkingTimes.vue'
import WorkingTime from './components/WorkingTime.vue'
import ClockManager from './components/ClockManager.vue'
import ChartManager from './components/ChartManager.vue'

const routes = [
  { path: '/', component: UserListPage },
  { path: '/user/:id', component: UserInsights, props: true },
  {
    path: '/workingTimes/:userid',
    component: WorkingTimes,
    props: route => ({ userId: Number(route.params.userid) })
  },
  {
    path: '/workingTime/:userid',
    component: WorkingTime,
    props: route => ({ userId: Number(route.params.userid) })
  },
  {
    path: '/workingTime/:userid/:workingtimeid',
    component: WorkingTime,
    props: route => ({ userId: Number(route.params.userid), workingTimeId: Number(route.params.workingtimeid) })
  },
  {
    path: '/clock/:userid',
    component: ClockManager,
    props: route => ({ userId: Number(route.params.userid) })
  },
  {
    path: '/chartManager/:userid',
    component: ChartManager,
    props: route => ({ userId: Number(route.params.userid) })
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
