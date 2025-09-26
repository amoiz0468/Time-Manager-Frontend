<template>
  <div class="insights-section-card">
    <h3 class="section-title">Working Times</h3>
    <div class="toolbar">
      <router-link class="btn ghost" :to="`/workingTime/${userId}`">+ New Working Time</router-link>
      <!-- <router-link class="btn ghost" :to="`/clock/${userId}`">Open Clock Manager</router-link> -->
      <!-- <router-link class="btn ghost" :to="`/chartManager/${userId}`">View Charts</router-link> -->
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
            <button @click="openEditModal(wt)">Edit</button>
            <router-link class="link" :to="`/workingTime/${userId}/${wt.id}`">Open</router-link>
            <button @click="deleteWorkingTime(wt.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="editModalOpen" class="modal-bg" @click.self="editModalOpen = false">
      <div class="modal-card">
        <h3 class="modal-title">Edit Working Time</h3>
        <form @submit.prevent="updateWorkingTime">
          <div class="modal-row">
            <label>Date:</label>
            <input type="date" v-model="editForm.date" />
          </div>
          <div class="modal-row">
            <label>Start Time:</label>
            <input type="time" v-model="editForm.startTime" step="60" />
          </div>
          <div class="modal-row">
            <label>End Time:</label>
            <input type="time" v-model="editForm.endTime" step="60" />
          </div>
          <div class="modal-actions">
            <button type="submit">Save</button>
            <button type="button" @click="editModalOpen = false">Cancel</button>
          </div>
        </form>
      </div>
    </div>
    <div v-else class="section-empty"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
const props = defineProps({ userId: Number })
const workingTimes = ref([])
const API_URL = `http://localhost:4000/api/workingtimes/${props.userId}`
const editModalOpen = ref(false)
const editForm = ref({ id: null, date: '', startTime: '', endTime: '' })
// alias method per requirements
async function getWorkingTimes() { await fetchWorkingTimes() }

async function fetchWorkingTimes() {
  const res = await fetch(API_URL)
  const json = await res.json()
  workingTimes.value = json.data || []
}
function openEditModal(wt) {
  // Parse date and time from start/end
  let date = ''
  let startTime = ''
  let endTime = ''
  if (wt.start) {
    const src = wt.start.replace('Z','').replace(' ', 'T')
    const d = new Date(src)
    if (!isNaN(d)) {
      date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      startTime = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    }
  }
  if (wt.end) {
    const src = wt.end.replace('Z','').replace(' ', 'T')
    const d = new Date(src)
    if (!isNaN(d)) {
      endTime = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    }
  }
  editForm.value = { id: wt.id, date, startTime, endTime }
  editModalOpen.value = true
}
async function updateWorkingTime() {
  if (!editForm.value.id) return
  // Validate and compose ISO8601 timestamps using Date to avoid invalid strings
  if (!editForm.value.date || !editForm.value.startTime || !editForm.value.endTime) {
    alert('Please fill date, start time, and end time')
    return
  }
  const dateIso = normalizeDate(editForm.value.date)
  const startTime24 = normalizeTimeTo24h(editForm.value.startTime)
  const endTime24 = normalizeTimeTo24h(editForm.value.endTime)
  const startIso = composeIso(dateIso, startTime24)
  const endIso = composeIso(dateIso, endTime24)
  if (isNaN(Date.parse(startIso)) || isNaN(Date.parse(endIso))) {
    alert('Invalid date/time format')
    return
  }
  const resp = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}/${editForm.value.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ working_time: { start: startIso, end: endIso } })
  })
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}))
    console.error('Update failed', err)
    alert('Update failed. Please ensure the end time is after the start time and try again.')
    return
  }
  editModalOpen.value = false
  fetchWorkingTimes()
}

function normalizeDate(d) {
  // Accepts 'YYYY-MM-DD' or 'MM/DD/YYYY'
  if (d.includes('-')) return d
  if (d.includes('/')) {
    const [mm, dd, yyyy] = d.split('/')
    return `${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`
  }
  return d
}
function normalizeTimeTo24h(t) {
  // Accepts 'HH:MM' or 'HH:MM AM/PM'
  if (!t) return t
  const upper = t.toUpperCase().trim()
  if (upper.endsWith('AM') || upper.endsWith('PM')) {
    const ampm = upper.endsWith('AM') ? 'AM' : 'PM'
    const core = upper.replace(/\s*(AM|PM)$/i, '')
    let [hh, mm] = core.split(':')
    let hour = parseInt(hh, 10)
    if (ampm === 'AM') {
      if (hour === 12) hour = 0
    } else {
      if (hour !== 12) hour += 12
    }
    return `${String(hour).padStart(2,'0')}:${mm}`
  }
  return t
}
function composeIso(dateStr, timeStr) {
  // Build ISO using UTC to avoid timezone drift
  const [year, month, day] = dateStr.split('-').map(n => parseInt(n, 10))
  const [hour, minute] = timeStr.split(':').map(n => parseInt(n, 10))
  const iso = new Date(Date.UTC(year, month - 1, day, hour, minute, 0)).toISOString()
  return iso
}
async function deleteWorkingTime(id) {
  await fetch(`http://localhost:4000/api/workingtimes/${id}`, {
    method: 'DELETE'
  })
  fetchWorkingTimes()
}
function formatDate(dt) {
  if (!dt) return ''
  // Support both '2025-09-24T10:00:00Z' and 'YYYY-MM-DD HH:MM:SS' formats
  if (dt.includes('T')) {
    return dt.split('T')[0]
  }
  return dt.split(' ')[0]
}
function formatTime(dt) {
  if (!dt) return ''
  if (dt.includes('T')) {
    return dt.split('T')[1]?.replace('Z','') || ''
  }
  return dt.split(' ')[1] || ''
}
onMounted(fetchWorkingTimes)
watch(() => props.userId, fetchWorkingTimes)
</script>

<style scoped>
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
.toolbar {
  display: flex;
  gap: 0.6rem;
  margin-bottom: 0.6rem;
}
.btn.ghost {
  background: #eef2ff;
  color: #374151;
  border: 1px solid #dbe2fe;
  border-radius: 8px;
  padding: 0.4em 0.9em;
  text-decoration: none;
  font-weight: 600;
}
.link { margin-left: 0.3em; color: #2563eb; text-decoration: none; }
.link:hover { text-decoration: underline; }
.section-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}
.section-table th, .section-table td {
  padding: 0.7em;
  border-bottom: 1px solid #e5e7eb;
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
  transition: background 0.2s, color 0.2s;
}
.section-table button:hover {
  background: #1742a0;
}
.modal-bg {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
 .modal-card {
   background: #f7f9fc;
   border-radius: 18px;
   box-shadow: 0 4px 24px rgba(37,99,235,0.10);
   padding: 2.5rem 2.5rem 2rem 2.5rem;
   color: #222;
   min-width: 340px;
   border: 1px solid #e5e7eb;
 }
 .modal-title {
   font-size: 1.3rem;
   font-weight: 700;
   color: #2563eb;
   margin-bottom: 1em;
 }
 .modal-row {
   display: flex;
   align-items: center;
   margin-bottom: 1em;
 }
 .modal-row label {
   width: 110px;
   color: #64748b;
   font-weight: 500;
 }
 .modal-row input {
   flex: 1;
   margin-left: 0.5em;
   padding: 0.5em;
   border-radius: 6px;
   border: 1px solid #e5e7eb;
   background: #fff;
 }
 .modal-actions {
   display: flex;
   gap: 1em;
   margin-top: 1em;
 }
 .modal-actions button {
   background: #2563eb;
   color: #fff;
   border: none;
   border-radius: 8px;
   padding: 0.5em 1.2em;
   font-size: 1em;
   font-weight: 600;
   cursor: pointer;
   box-shadow: 0 2px 12px rgba(37,99,235,0.10);
   transition: background 0.2s, color 0.2s;
 }
 .modal-actions button:hover {
   background: #1742a0;
 }
.section-table th {
  background: #f7f9fc;
  color: #2563eb;
  font-weight: 600;
}
.section-empty {
  color: #64748b;
  font-size: 1.08em;
  margin-top: 1em;
}
</style>
