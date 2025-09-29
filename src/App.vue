<script setup>
import { ref, onMounted } from 'vue'
import BarChart from './components/BarChart.vue'
import LineChart from './components/LineChart.vue'
import PieChart from './components/PieChart.vue'

// State management
const currentView = ref('users')
const selectedUser = ref(null)
const selectedWorkingTime = ref(null)
const users = ref([])
const workingTimes = ref([])
const clocks = ref([])
const menuOpen = ref(null)

// User management
const showUserModal = ref(false)
const isEditUser = ref(false)
const editUser = ref(null)
const userForm = ref({ name: '', email: '' })

// Working time management
const showWorkingTimeModal = ref(false)
const isEditWorkingTime = ref(false)
const editWorkingTime = ref(null)
const editWorkingTimeMode = ref(false)
const workingTimeForm = ref({ date: '', startTime: '', endTime: '' })
const editFormDate = ref('')
const editFormStartTime = ref('')
const editFormEndTime = ref('')
const newWorkingTimeDate = ref('')
const newWorkingTimeStart = ref('')
const newWorkingTimeEnd = ref('')

// Clock management
const clockIn = ref(false)
const startDateTime = ref(null)
const elapsedSeconds = ref(0)
const validationMsg = ref('')
let timerInterval = null

// API URLs
const API_URL = 'http://localhost:4000/api'

// User management methods
async function fetchUsers() {
  try {
    const res = await fetch(`${API_URL}/users`)
    const json = await res.json()
    users.value = json.data || []
  } catch (e) {
    users.value = []
  }
}

function getInitials(name) {
  if (!name) return ''
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
}

function selectUser(user) {
  selectedUser.value = user
  currentView.value = 'user-insights'
  fetchWorkingTimes()
  fetchClocks()
}

function goBackToUsers() {
  currentView.value = 'users'
  selectedUser.value = null
}

function goBackToUserInsights() {
  currentView.value = 'user-insights'
  selectedWorkingTime.value = null
}

function openCreateUserModal() {
  isEditUser.value = false
  editUser.value = null
  userForm.value = { name: '', email: '' }
  showUserModal.value = true
}

function openEditUserModal(user) {
  isEditUser.value = true
  editUser.value = user
  userForm.value = { name: user.name || user.username, email: user.email }
  showUserModal.value = true
}

function closeUserModal() {
  showUserModal.value = false
  menuOpen.value = null
}

async function saveUser() {
  const payload = {
    user: {
      username: userForm.value.name,
      email: userForm.value.email
    }
  }
  
  if (isEditUser.value && editUser.value) {
    await fetch(`${API_URL}/users/${editUser.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } else {
    await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  }
  
  closeUserModal()
  await fetchUsers()
}

async function deleteUser(userId) {
  await fetch(`${API_URL}/users/${userId}`, { method: 'DELETE' })
  await fetchUsers()
  menuOpen.value = null
}

function toggleMenu(id) {
  menuOpen.value = menuOpen.value === id ? null : id
}

// Working time management methods
async function fetchWorkingTimes() {
  if (!selectedUser.value) return
  try {
    const res = await fetch(`${API_URL}/workingtimes/${selectedUser.value.id}`)
    const json = await res.json()
    workingTimes.value = json.data || []
  } catch (e) {
    workingTimes.value = []
  }
}

function openCreateWorkingTimeModal() {
  isEditWorkingTime.value = false
  editWorkingTime.value = null
  const today = new Date()
  workingTimeForm.value = {
    date: formatDateForInput(today),
    startTime: '09:00',
    endTime: '17:00'
  }
  showWorkingTimeModal.value = true
}

function openEditWorkingTimeModal(wt) {
  isEditWorkingTime.value = true
  editWorkingTime.value = wt
  // Handle YYYY-MM-DD hh:mm:ss format
  const startDate = new Date(wt.start.replace(' ', 'T'))
  const endDate = new Date(wt.end.replace(' ', 'T'))
  workingTimeForm.value = {
    date: formatDateForInput(startDate),
    startTime: formatTimeForInput(startDate),
    endTime: formatTimeForInput(endDate)
  }
  showWorkingTimeModal.value = true
}

function closeWorkingTimeModal() {
  showWorkingTimeModal.value = false
}

async function saveWorkingTime() {
  if (!selectedUser.value) return
  
  // Convert to YYYY-MM-DD hh:mm:ss format
  const startFormatted = `${workingTimeForm.value.date} ${workingTimeForm.value.startTime}:00`
  const endFormatted = `${workingTimeForm.value.date} ${workingTimeForm.value.endTime}:00`
  const payload = { working_time: { start: startFormatted, end: endFormatted } }
  
  if (isEditWorkingTime.value && editWorkingTime.value) {
    await fetch(`${API_URL}/workingtimes/${selectedUser.value.id}/${editWorkingTime.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } else {
    await fetch(`${API_URL}/workingtimes/${selectedUser.value.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  }
  
  closeWorkingTimeModal()
  await fetchWorkingTimes()
}

async function deleteWorkingTime(id) {
  await fetch(`${API_URL}/workingtimes/${id}`, { method: 'DELETE' })
  await fetchWorkingTimes()
}

function viewWorkingTime(wt) {
  selectedWorkingTime.value = wt
  currentView.value = 'working-time'
  editWorkingTimeMode.value = false
}

async function createWorkingTime() {
  if (!selectedUser.value) return
  // Convert to YYYY-MM-DD hh:mm:ss format
  const startFormatted = `${newWorkingTimeDate.value} ${newWorkingTimeStart.value}:00`
  const endFormatted = `${newWorkingTimeDate.value} ${newWorkingTimeEnd.value}:00`
  const payload = { working_time: { start: startFormatted, end: endFormatted } }
  
  await fetch(`${API_URL}/workingtimes/${selectedUser.value.id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  
  await fetchWorkingTimes()
  newWorkingTimeDate.value = ''
  newWorkingTimeStart.value = ''
  newWorkingTimeEnd.value = ''
}

async function updateWorkingTime() {
  if (!selectedUser.value || !selectedWorkingTime.value) return
  // Convert to YYYY-MM-DD hh:mm:ss format
  const startFormatted = `${editFormDate.value} ${editFormStartTime.value}:00`
  const endFormatted = `${editFormDate.value} ${editFormEndTime.value}:00`
  const payload = { working_time: { start: startFormatted, end: endFormatted } }
  
  await fetch(`${API_URL}/workingtimes/${selectedUser.value.id}/${selectedWorkingTime.value.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  
  await fetchWorkingTimes()
  editWorkingTimeMode.value = false
}

// Clock management methods
async function fetchClocks() {
  if (!selectedUser.value) return
  try {
    const res = await fetch(`${API_URL}/clocks/${selectedUser.value.id}`)
    const json = await res.json()
    const list = json.data || []
    list.sort((a, b) => new Date(a.time) - new Date(b.time))
    clocks.value = list
    
    if (clocks.value.length > 0) {
      const latest = clocks.value[clocks.value.length - 1]
      clockIn.value = !!latest.status
      startDateTime.value = clockIn.value ? latest.time : null
      setupOrClearTimer()
    } else {
      clockIn.value = false
      startDateTime.value = null
      setupOrClearTimer()
    }
  } catch (e) {
    clocks.value = []
  }
}

async function clock() {
  if (!selectedUser.value) return
  
  // Convert to YYYY-MM-DD hh:mm:ss format
  const nowFormatted = formatToRequiredFormat(new Date())
  const nextStatus = !clockIn.value
  
  await fetch(`${API_URL}/clocks/${selectedUser.value.id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clock: { time: nowFormatted, status: nextStatus } })
  })
  
  await fetchClocks()
}

async function refreshClock() {
  await fetchClocks()
}

function setupOrClearTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  
  if (clockIn.value && startDateTime.value) {
    // Handle YYYY-MM-DD hh:mm:ss format
    const start = new Date(startDateTime.value.replace(' ', 'T'))
    elapsedSeconds.value = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000))
    timerInterval = setInterval(() => {
      elapsedSeconds.value += 1
    }, 1000)
  } else {
    elapsedSeconds.value = 0
  }
}

// Utility functions - Convert to YYYY-MM-DD hh:mm:ss format
function formatDate(dt) {
  if (!dt) return ''
  // Convert ISO format to YYYY-MM-DD hh:mm:ss
  if (dt.includes('T')) {
    const date = new Date(dt)
    return formatToRequiredFormat(date)
  }
  // Already in correct format or return as is
  return dt.split(' ')[0]
}

function formatTime(dt) {
  if (!dt) return ''
  // Convert ISO format to YYYY-MM-DD hh:mm:ss
  if (dt.includes('T')) {
    const date = new Date(dt)
    return formatToRequiredFormat(date).split(' ')[1]
  }
  // Already in correct format or return time part
  return dt.split(' ')[1] || ''
}

function formatToRequiredFormat(date) {
  // Convert Date object to "YYYY-MM-DD hh:mm:ss" format
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

function formatElapsed(total) {
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function formatDateForInput(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatTimeForInput(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// Initialize
onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="app">
    <!-- Header with User Management -->
    <div class="main-header">
      <div>
        <h1 class="main-title">Time Manager Dashboard</h1>
        <p class="main-subtitle">Manage your team members and track their working time</p>
      </div>
      <button class="add-user-btn" @click="openCreateUserModal">+ Add User</button>
    </div>

    <!-- Main Content Area -->
    <div class="main-content">
      <!-- User List View (Default) -->
      <div v-if="currentView === 'users'" class="users-view">
        <div class="user-cards">
          <div v-if="users.length === 0" class="empty-message">No users found.</div>
          <div v-for="user in users" :key="user.id" class="user-card" @click="selectUser(user)">
            <div class="user-card-top">
              <div class="user-avatar">{{ getInitials(user.username || user.name) }}</div>
              <div class="user-info">
                <div class="user-name">{{ user.username || user.name }}</div>
                <div class="user-role">{{ user.role || 'Developer' }}</div>
              </div>
              <div class="user-menu">
                <button class="menu-btn" @click.stop="toggleMenu(user.id)">⋮</button>
                <div v-if="menuOpen === user.id" class="menu-dropdown">
                  <div class="menu-item" @click.stop="openEditUserModal(user)">✏️ Edit</div>
                  <div class="menu-item delete" @click.stop="deleteUser(user.id)">🗑️ Delete</div>
                </div>
              </div>
            </div>
            <div class="user-card-status">
              <span :class="['status-badge', user.status || 'active']">{{ user.status ? user.status.charAt(0).toUpperCase() + user.status.slice(1) : 'Active' }}</span>
            </div>
            <div class="user-card-hours">
              <div>
                <span class="hours-label">Today</span>
                <span class="hours-value">{{ user.todayHours || '0h' }}</span>
              </div>
              <div>
                <span class="hours-label">This Week</span>
                <span class="hours-value">{{ user.weekHours || '0h' }}</span>
              </div>
            </div>
            <div class="user-card-last">
              <span class="last-label">Last active:</span>
              <span class="last-value">{{ user.lastActive || 'N/A' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- User Insights View -->
      <div v-if="currentView === 'user-insights' && selectedUser" class="user-insights-view">
        <div class="toolbar">
          <button class="back-btn" @click="goBackToUsers">← Back to Users</button>
        </div>
        
        <div class="insights-main">
          <div class="insights-card">
            <div class="insights-header">
              <div class="insights-avatar">{{ getInitials(selectedUser.username || selectedUser.name) }}</div>
              <div>
                <h2 class="insights-name">{{ selectedUser.username || selectedUser.name }}</h2>
                <div class="insights-role">{{ selectedUser.role || 'Developer' }}</div>
              </div>
            </div>
            <div class="insights-info">
              <div><span class="label">Email:</span> {{ selectedUser.email }}</div>
              <div><span class="label">Status:</span> <span class="status-badge active">Active</span></div>
            </div>
          </div>

          <!-- Working Times Section -->
          <div class="insights-section">
            <div class="insights-section-card">
              <h3 class="section-title">Working Times</h3>
              <div class="toolbar">
                <button class="btn ghost" @click="openCreateWorkingTimeModal">+ New Working Time</button>
              </div>
              <table v-if="workingTimes.length" class="section-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="wt in workingTimes" :key="wt.id">
                    <td style="text-align:center;">{{ formatDate(wt.start) }}</td>
                    <td style="text-align:center;">{{ formatTime(wt.start) }}</td>
                    <td style="text-align:center;">{{ formatTime(wt.end) }}</td>
                    <td style="text-align:center;">
                      <button @click="openEditWorkingTimeModal(wt)">Edit</button>
                      <button @click="viewWorkingTime(wt)">View</button>
                      <button @click="deleteWorkingTime(wt.id)">Delete</button>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-else class="section-empty">No working times found.</div>
            </div>
          </div>

          <!-- Clock Manager Section -->
          <div class="insights-section">
            <div class="insights-section-card">
              <h3 class="section-title">Clock Manager</h3>
              <div class="clock-status">
                <div>
                  <span class="badge" :class="clockIn ? 'badge-on' : 'badge-off'">{{ clockIn ? 'Clocked In' : 'Clocked Out' }}</span>
                </div>
                <div class="status-meta">
                  <span class="label">Start DateTime:</span>
                  <span class="value">{{ startDateTime || '—' }}</span>
                </div>
                <div class="status-meta">
                  <span class="label">Elapsed:</span>
                  <span class="value">{{ formatElapsed(elapsedSeconds) }}</span>
                </div>
                <div class="actions">
                  <button type="button" @click.stop="clock" class="primary">{{ clockIn ? 'Clock Out' : 'Clock In' }}</button>
                  <button type="button" @click.stop="refreshClock" class="ghost">Refresh</button>
                </div>
              </div>
              <div v-if="validationMsg" class="validation">{{ validationMsg }}</div>
              <h4 class="section-subtitle">History</h4>
              <table v-if="clocks.length" class="section-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="clock in clocks" :key="clock.id">
                    <td style="text-align:center;">{{ formatDate(clock.time) }}</td>
                    <td style="text-align:center;">{{ formatTime(clock.time) }}</td>
                    <td style="text-align:center;">{{ clock.status }}</td>
                  </tr>
                </tbody>
              </table>
              <div v-else class="section-empty">No clocks found.</div>
            </div>
          </div>

          <!-- Charts Section -->
          <div class="insights-section">
            <div class="insights-section-card">
              <h3 class="section-title">Working Time Insights</h3>
              <BarChart :userId="selectedUser.id" />
              <LineChart :userId="selectedUser.id" />
              <PieChart :userId="selectedUser.id" />
            </div>
          </div>
        </div>
      </div>

      <!-- Working Time Detail View -->
      <div v-if="currentView === 'working-time' && selectedWorkingTime" class="working-time-view">
        <div class="toolbar">
          <button class="back-btn" @click="goBackToUserInsights">← Back to User Insights</button>
        </div>
        
        <div class="workingtime-card">
          <h2>Working Time Details</h2>
          <div v-if="selectedWorkingTime">
            <p><strong>ID:</strong> {{ selectedWorkingTime.id }}</p>
            <p><strong>Start:</strong> {{ selectedWorkingTime.start }}</p>
            <p><strong>End:</strong> {{ selectedWorkingTime.end }}</p>
            <button @click="editWorkingTimeMode = true">Edit</button>
            <button @click="deleteWorkingTime(selectedWorkingTime.id)">Delete</button>
          </div>
          <div v-else>
            <p>No working time selected.</p>
          </div>
          
          <div v-if="editWorkingTimeMode">
            <h3>Edit Working Time</h3>
            <form @submit.prevent="updateWorkingTime">
              <div class="row">
                <label>Date</label>
                <input type="date" v-model="editFormDate" />
              </div>
              <div class="row">
                <label>Start</label>
                <input type="time" v-model="editFormStartTime" step="60" />
              </div>
              <div class="row">
                <label>End</label>
                <input type="time" v-model="editFormEndTime" step="60" />
              </div>
              <button type="submit">Save</button>
              <button type="button" @click="editWorkingTimeMode = false">Cancel</button>
            </form>
          </div>
          
          <div>
            <h3>Create Working Time</h3>
            <form @submit.prevent="createWorkingTime">
              <div class="row">
                <label>Date</label>
                <input type="date" v-model="newWorkingTimeDate" />
              </div>
              <div class="row">
                <label>Start</label>
                <input type="time" v-model="newWorkingTimeStart" step="60" />
              </div>
              <div class="row">
                <label>End</label>
                <input type="time" v-model="newWorkingTimeEnd" step="60" />
              </div>
              <button type="submit">Create</button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- User Modal -->
    <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
      <div class="modal-content">
        <h2>{{ isEditUser ? 'Edit User' : 'Create User' }}</h2>
        <form @submit.prevent="saveUser">
          <div class="form-group">
            <label>Name</label>
            <input v-model="userForm.name" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input v-model="userForm.email" type="email" required />
          </div>
          <div class="modal-actions">
            <button type="submit" class="save-btn">{{ isEditUser ? 'Update' : 'Create' }}</button>
            <button type="button" class="cancel-btn" @click="closeUserModal">Cancel</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Working Time Modal -->
    <div v-if="showWorkingTimeModal" class="modal-overlay" @click.self="closeWorkingTimeModal">
      <div class="modal-content">
        <h2>{{ isEditWorkingTime ? 'Edit Working Time' : 'Create Working Time' }}</h2>
        <form @submit.prevent="saveWorkingTime">
          <div class="form-group">
            <label>Date</label>
            <input type="date" v-model="workingTimeForm.date" required />
          </div>
          <div class="form-group">
            <label>Start Time</label>
            <input type="time" v-model="workingTimeForm.startTime" step="60" required />
          </div>
          <div class="form-group">
            <label>End Time</label>
            <input type="time" v-model="workingTimeForm.endTime" step="60" required />
          </div>
          <div class="modal-actions">
            <button type="submit" class="save-btn">{{ isEditWorkingTime ? 'Update' : 'Create' }}</button>
            <button type="button" class="cancel-btn" @click="closeWorkingTimeModal">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Global styles */
.app {
  min-height: 100vh;
  background: #f7f9fc;
  font-family: 'Segoe UI', Arial, sans-serif;
}

.main-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2.5rem 2.5rem 1.5rem 2.5rem;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.main-title {
  font-size: 2.1rem;
  font-weight: 700;
  color: #222;
  margin-bottom: 0.2em;
}

.main-subtitle {
  color: #64748b;
  font-size: 1.08em;
}

.add-user-btn {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.7em 1.7em;
  font-size: 1.08em;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(37,99,235,0.10);
  transition: background 0.2s;
}

.add-user-btn:hover {
  background: #1742a0;
}

.main-content {
  padding: 2.5rem;
}

/* User cards */
.user-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.user-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 2rem 2.2rem 1.5rem 2.2rem;
  color: #222;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  position: relative;
  border: 1px solid #e5e7eb;
  transition: box-shadow 0.2s, border 0.2s;
}

.user-card:hover {
  box-shadow: 0 4px 24px rgba(37,99,235,0.13);
  border: 1px solid #2563eb33;
}

.user-card-top {
  display: flex;
  align-items: center;
  margin-bottom: 1.1rem;
}

.user-avatar {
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

.user-info {
  flex: 1;
}

.user-name {
  font-size: 1.15rem;
  font-weight: 700;
  color: #222;
}

.user-role {
  font-size: 0.98rem;
  color: #64748b;
}

.user-menu {
  position: relative;
}

.menu-btn {
  background: none;
  border: none;
  font-size: 1.3rem;
  color: #64748b;
  cursor: pointer;
  padding: 0 0.2em;
}

.menu-dropdown {
  position: absolute;
  top: 2.2em;
  right: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.10);
  min-width: 120px;
  z-index: 10;
}

.menu-item {
  padding: 0.7em 1.2em;
  cursor: pointer;
  font-size: 1em;
  color: #222;
  transition: background 0.2s;
}

.menu-item:hover {
  background: #f1f5f9;
}

.menu-item.delete {
  color: #ef4444;
}

.user-card-status {
  margin-bottom: 0.7em;
}

.status-badge {
  display: inline-block;
  padding: 0.3em 1em;
  border-radius: 12px;
  font-size: 0.98em;
  font-weight: 600;
  background: #f1f5f9;
  color: #64748b;
}

.status-badge.active {
  background: #e5fbe5;
  color: #22c55e;
}

.user-card-hours {
  display: flex;
  gap: 2.5em;
  margin-bottom: 0.7em;
}

.hours-label {
  color: #64748b;
  font-size: 0.98em;
}

.hours-value {
  font-weight: 700;
  color: #222;
  font-size: 1.08em;
}

.user-card-last {
  color: #64748b;
  font-size: 0.98em;
  margin-top: 0.7em;
}

.last-label {
  margin-right: 0.3em;
}

.last-value {
  color: #222;
}

.empty-message {
  text-align: center;
  color: #2563eb;
  margin-top: 2em;
  font-size: 1.2em;
}

/* User insights view */
.toolbar {
  padding: 0 2.5rem;
  margin-top: 1rem;
}

.back-btn {
  color: #2563eb;
  font-weight: 600;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1em;
}

.back-btn:hover {
  text-decoration: underline;
}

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

.insights-section {
  margin-bottom: 2rem;
}

.insights-section-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 2rem 2.2rem 1.5rem 2.2rem;
  color: #222;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #222;
  margin-bottom: 1em;
}

.section-subtitle {
  font-size: 1.05rem;
  font-weight: 700;
  color: #2563eb;
  margin: 1.2rem 0 0.6rem 0;
}

.btn.ghost {
  background: #eef2ff;
  color: #374151;
  border: 1px solid #dbe2fe;
  border-radius: 8px;
  padding: 0.4em 0.9em;
  text-decoration: none;
  font-weight: 600;
  cursor: pointer;
  margin-right: 0.5em;
}

.section-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

.section-table th, .section-table td {
  padding: 0.7em;
  border-bottom: 1px solid #e5e7eb;
}

.section-table th {
  background: #f7f9fc;
  color: #2563eb;
  font-weight: 600;
}

.section-table button {
  margin: 0 0.2em;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.3em 1em;
  font-size: 0.95em;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(37,99,235,0.10);
  transition: background 0.2s;
}

.section-table button:hover {
  background: #1742a0;
}

.section-empty {
  color: #64748b;
  font-size: 1.08em;
  margin-top: 1em;
}

/* Clock status */
.clock-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.85rem;
}

.badge-on {
  background: rgba(34,197,94,0.15);
  color: #16a34a;
}

.badge-off {
  background: rgba(239,68,68,0.15);
  color: #dc2626;
}

.status-meta {
  color: #64748b;
}

.status-meta .label {
  margin-right: 0.4rem;
  font-weight: 600;
}

.status-meta .value {
  color: #334155;
}

.actions {
  display: flex;
  gap: 0.6rem;
}

.actions .primary {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.5em 1.2em;
  font-size: 1em;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(37,99,235,0.10);
  transition: background 0.2s;
}

.actions .primary:hover {
  background: #1742a0;
}

.actions .ghost {
  background: #eef2ff;
  color: #374151;
  border: 1px solid #dbe2fe;
  border-radius: 8px;
  padding: 0.5em 1.2em;
  font-size: 1em;
  font-weight: 600;
  cursor: pointer;
}

.validation {
  color: #ef4444;
  font-size: 0.9em;
  margin-top: 0.5em;
}

/* Working time view */
.workingtime-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 2rem;
  color: #222;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.row {
  display: flex;
  align-items: center;
  margin-bottom: 1em;
}

.row label {
  width: 110px;
  color: #64748b;
  font-weight: 500;
}

.row input {
  flex: 1;
  margin-left: 0.5em;
  padding: 0.5em;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: #fff;
}

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(16,22,36,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #232a3d;
  border-radius: 12px;
  padding: 2rem 2.5rem;
  box-shadow: 0 4px 32px rgba(37,99,235,0.15);
  min-width: 350px;
  color: #e2e8f0;
}

.modal-content h2 {
  color: #e2e8f0;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.form-group {
  margin-bottom: 1.2rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.4rem;
  color: #94a3b8;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 0.6em;
  border: 1px solid #232a3d;
  border-radius: 5px;
  font-size: 1em;
  background: #151b2b;
  color: #e2e8f0;
}

.form-group input:focus {
  outline: 2px solid #2563eb;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1em;
  margin-top: 1.5em;
}

.save-btn {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 0.6em 1.5em;
  font-weight: 600;
  cursor: pointer;
}

.save-btn:hover {
  background: #1742a0;
}

.cancel-btn {
  background: #232a3d;
  color: #2563eb;
  border: 1px solid #2563eb;
  border-radius: 5px;
  padding: 0.6em 1.5em;
  font-weight: 600;
  cursor: pointer;
}

.cancel-btn:hover {
  background: #151b2b;
}

button {
  font-family: inherit;
}
</style>
