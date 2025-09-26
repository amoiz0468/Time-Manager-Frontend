<template>
  <div class="insights-section-card">
    <h3 class="section-title">Clock Manager</h3>
    <div class="toolbar">
      <!-- <router-link class="btn ghost" :to="`/workingTimes/${userId}`">← Back to Working Times</router-link> -->
      <!-- <router-link class="btn ghost" :to="`/chartManager/${userId}`">View Charts</router-link> -->
    </div>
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
        <button type="button" @click.stop="refresh" class="ghost">Refresh</button>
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
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
const props = defineProps({ userId: Number })
const clocks = ref([])
const todaysWorkingRanges = ref([]) // [{start: Date, end: Date}]
const validationMsg = ref('')
const clockIn = ref(false)
const startDateTime = ref(null)
const elapsedSeconds = ref(0)
let timerInterval = null
const API_URL = `http://localhost:4000/api/clocks/${props.userId}`

async function fetchClocks() {
  const res = await fetch(API_URL)
  const json = await res.json()
  const list = json.data || []
  // Sort by time to ensure latest is correct regardless of backend order
  list.sort((a, b) => new Date((a.time || '').replace(' ', 'T')) - new Date((b.time || '').replace(' ', 'T')))
  clocks.value = list
  // Determine current status from latest clock
  if (clocks.value.length > 0) {
    const latest = clocks.value[clocks.value.length - 1]
    clockIn.value = !!latest.status
    startDateTime.value = clockIn.value ? normalizeDateTime(latest.time) : null
    setupOrClearTimer()
  } else {
    clockIn.value = false
    startDateTime.value = null
    setupOrClearTimer()
  }
}
async function fetchTodaysWorkingRanges() {
  // Get today's working times for the user and build date ranges
  const baseUrl = `http://localhost:4000/api/workingtimes/${props.userId}`
  const res = await fetch(baseUrl)
  const json = await res.json()
  const all = json.data || []
  const todayStr = new Date().toISOString().slice(0,10)
  todaysWorkingRanges.value = all
    .filter(w => (w.start || '').slice(0,10) === todayStr)
    .map(w => ({
      start: new Date((w.start || '').replace(' ', 'T')),
      end: new Date((w.end || '').replace(' ', 'T'))
    }))
}
function normalizeDateTime(dt) {
  if (!dt) return ''
  if (dt.includes('T')) return dt.replace('Z','').replace('T',' ')
  return dt
}
function formatDate(dt) {
  if (!dt) return ''
  // Support both '2025-09-24T09:00:00Z' and 'YYYY-MM-DD HH:MM:SS' formats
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
function formatElapsed(total) {
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  return `${String(hrs).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`
}
async function clock() {
  const nowIso = new Date().toISOString()
  const nextStatus = !clockIn.value
  // Validate: only allow clocking within any scheduled WT for today
  await fetchTodaysWorkingRanges()
  const now = new Date()
  const inAnyRange = todaysWorkingRanges.value.some(r => now >= r.start && now <= r.end)
  if (!inAnyRange) {
    validationMsg.value = 'Cannot clock outside today\'s scheduled working times.'
    setTimeout(() => validationMsg.value = '', 2500)
    return
  }
  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clock: { time: nowIso, status: nextStatus } })
  })
  await refresh()
}
async function refresh() { await Promise.all([fetchClocks(), fetchTodaysWorkingRanges()]) }
onMounted(fetchClocks)
watch(() => props.userId, fetchClocks)

function setupOrClearTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  if (clockIn.value && startDateTime.value) {
    // initialize elapsed with existing in-progress period
    const start = new Date(startDateTime.value.replace(' ', 'T'))
    elapsedSeconds.value = Math.max(0, Math.floor((Date.now() - start.getTime())/1000))
    timerInterval = setInterval(() => {
      const now = new Date()
      // Stop timer automatically at the end of the latest WT range
      if (todaysWorkingRanges.value.length) {
        const lastEnd = todaysWorkingRanges.value[todaysWorkingRanges.value.length - 1].end
        if (now >= lastEnd) {
          clearInterval(timerInterval); timerInterval = null
          clockIn.value = false
          return
        }
      }
      elapsedSeconds.value += 1
    }, 1000)
  } else {
    elapsedSeconds.value = 0
  }
}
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
.section-subtitle {
  font-size: 1.05rem;
  font-weight: 700;
  color: #2563eb;
  margin: 1.2rem 0 0.6rem 0;
}
.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #222;
  margin-bottom: 1em;
}
.toolbar { display: flex; gap: 0.6rem; margin-bottom: 0.6rem; }
.btn.ghost {
  background: #eef2ff;
  color: #374151;
  border: 1px solid #dbe2fe;
  border-radius: 8px;
  padding: 0.4em 0.9em;
  text-decoration: none;
  font-weight: 600;
}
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
.badge-on { background: rgba(34,197,94,0.15); color: #16a34a; }
.badge-off { background: rgba(239,68,68,0.15); color: #dc2626; }
.status-meta { color: #64748b; }
.status-meta .label { margin-right: 0.4rem; font-weight: 600; }
.status-meta .value { color: #334155; }
.actions { display: flex; gap: 0.6rem; }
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
  transition: background 0.2s, color 0.2s;
}
.actions .primary:hover { background: #1742a0; }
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
.section-empty {
  color: #64748b;
  font-size: 1.08em;
  margin-top: 1em;
}
</style>
