<template>
  <DashboardLayout>
    <div class="toolbar">
      <router-link class="back-link" to="/">← Back to Users</router-link>
    </div>
    <div v-if="user" class="insights-main">
      <div class="insights-card">
        <div class="insights-header">
          <div class="insights-avatar">{{ getInitials(user.username || user.name) }}</div>
          <div>
            <h2 class="insights-name">{{ user.username || user.name }}</h2>
            <div class="insights-role">{{ user.role || 'Developer' }}</div>
          </div>
        </div>
        <div class="insights-info">
          <div><span class="label">Email:</span> {{ user.email }}</div>
          <div><span class="label">Status:</span> <span class="status-badge active">Active</span></div>
        </div>
      </div>
      <div class="insights-section">
        <WorkingTimes :userId="user.id" />
      </div>
      <div class="insights-section">
        <ClockManager :userId="user.id" />
      </div>
      <div class="insights-section">
        <ChartManager :userId="user.id" />
      </div>
    </div>
    <div v-else class="insights-main">
      <p>Loading user details...</p>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import DashboardLayout from './DashboardLayout.vue'
import WorkingTimes from './WorkingTimes.vue'
import ClockManager from './ClockManager.vue'
import ChartManager from './ChartManager.vue'

const route = useRoute()
const user = ref(null)
const API_URL = 'http://localhost:4000/api/users/'

function getInitials(name) {
  if (!name) return ''
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
}

async function fetchUser() {
  const res = await fetch(API_URL + route.params.id)
  const json = await res.json()
  user.value = json.data
}
onMounted(fetchUser)
</script>

<style scoped>
.toolbar {
  padding: 0 2.5rem;
  margin-top: 1rem;
}
.back-link {
  color: #2563eb;
  font-weight: 600;
  text-decoration: none;
}
.back-link:hover { text-decoration: underline; }
.insights-main {
  padding: 2.5rem;
  background: #f7f9fc;
}
.insights-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 2rem 2.2rem 1.5rem 2.2rem;
  color: #222;
  display: flex;
  flex-direction: column;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}
.insights-header {
  display: flex;
  align-items: center;
  margin-bottom: 1.1rem;
}
.insights-avatar {
  width: 48px;
  height: 48px;
  background: #e5e7eb;
  color: #2563eb;
  font-size: 1.3rem;
  font-weight: 700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1.1rem;
}
.insights-name {
  font-size: 1.15rem;
  font-weight: 700;
  color: #222;
  margin: 0;
}
.insights-role {
  font-size: 0.98rem;
  color: #64748b;
}
.insights-info {
  font-size: 1.08rem;
  color: #222;
  margin-bottom: 0.7em;
}
.label {
  color: #64748b;
  font-size: 0.98em;
  margin-right: 0.3em;
}
.status-badge {
  display: inline-block;
  padding: 0.3em 1em;
  border-radius: 12px;
  font-size: 0.98em;
  font-weight: 600;
  background: #e5fbe5;
  color: #22c55e;
}
.insights-section {
  margin-bottom: 2rem;
}
</style>
