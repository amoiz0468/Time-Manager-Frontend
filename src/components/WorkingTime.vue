<template>
  <div class="workingtime-card">
    <h2>Working Time</h2>
    <div class="toolbar">
      <router-link class="btn ghost" :to="`/workingTimes/${userId}`">← Back to Working Times</router-link>
    </div>
    <div v-if="workingTime">
      <p><strong>ID:</strong> {{ workingTime.id }}</p>
      <p><strong>Start:</strong> {{ workingTime.start }}</p>
      <p><strong>End:</strong> {{ workingTime.end }}</p>
      <button @click="editMode = true">Edit</button>
      <button @click="deleteWorkingTime">Delete</button>
    </div>
    <div v-else>
      <p>No working time selected.</p>
    </div>
    <div v-if="editMode">
      <h3>Edit Working Time</h3>
      <form @submit.prevent="updateWorkingTime">
        <div class="row">
          <label>Date</label>
          <input type="date" v-model="formDate" />
        </div>
        <div class="row">
          <label>Start</label>
          <input type="time" v-model="formStartTime" step="60" />
        </div>
        <div class="row">
          <label>End</label>
          <input type="time" v-model="formEndTime" step="60" />
        </div>
        <button type="submit">Save</button>
        <button type="button" @click="editMode = false">Cancel</button>
      </form>
    </div>
    <div>
      <h3>Create Working Time</h3>
      <form @submit.prevent="createWorkingTime">
        <div class="row">
          <label>Date</label>
          <input type="date" v-model="newDate" />
        </div>
        <div class="row">
          <label>Start</label>
          <input type="time" v-model="newStartTime" step="60" />
        </div>
        <div class="row">
          <label>End</label>
          <input type="time" v-model="newEndTime" step="60" />
        </div>
        <button type="submit">Create</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const props = defineProps({ userId: Number, workingTimeId: Number })
const workingTime = ref(null)
const editMode = ref(false)
const form = ref({ start: '', end: '' })
const newWorkingTime = ref({ start: '', end: '' })
const today = new Date()
const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const defaultStart = `${String(today.getHours()).padStart(2,'0')}:00`
const defaultEnd = `${String((today.getHours()+1)%24).padStart(2,'0')}:00`
const newDate = ref(fmtDate(today))
const newStartTime = ref(defaultStart)
const newEndTime = ref(defaultEnd)
const formDate = ref(fmtDate(today))
const formStartTime = ref(defaultStart)
const formEndTime = ref(defaultEnd)

async function getWorkingTime() {
  if (!props.userId || !props.workingTimeId) return
  const res = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}/${props.workingTimeId}`)
  const json = await res.json()
  workingTime.value = json.data
  form.value.start = workingTime.value.start
  form.value.end = workingTime.value.end
  if (workingTime.value?.start) {
    const d = new Date((workingTime.value.start || '').replace(' ', 'T'))
    if (!isNaN(d)) {
      formDate.value = fmtDate(d)
      formStartTime.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    }
  }
  if (workingTime.value?.end) {
    const d = new Date((workingTime.value.end || '').replace(' ', 'T'))
    if (!isNaN(d)) {
      formEndTime.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    }
  }
}
async function createWorkingTime() {
  if (!props.userId) return
  // Normalize strings like 'YYYY-MM-DD hh:mm:ss' to ISO
  const normalize = (s) => {
    if (!s) return s
    if (s.includes('T')) return s
    return new Date(s.replace(' ', 'T')).toISOString()
  }
  const startIso = new Date(`${newDate.value}T${newStartTime.value}:00`).toISOString()
  const endIso = new Date(`${newDate.value}T${newEndTime.value}:00`).toISOString()
  const payload = { start: startIso, end: endIso }
  const res = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ working_time: payload })
  })
  const json = await res.json()
  workingTime.value = json.data
  newWorkingTime.value = { start: '', end: '' }
}
async function updateWorkingTime() {
  if (!props.userId || !props.workingTimeId) return
  const normalize = (s) => {
    if (!s) return s
    if (s.includes('T')) return s
    return new Date(s.replace(' ', 'T')).toISOString()
  }
  const startIso = new Date(`${formDate.value}T${formStartTime.value}:00`).toISOString()
  const endIso = new Date(`${formDate.value}T${formEndTime.value}:00`).toISOString()
  const payload = { start: startIso, end: endIso }
  const res = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}/${props.workingTimeId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ working_time: payload })
  })
  const json = await res.json()
  workingTime.value = json.data
  editMode.value = false
}
async function deleteWorkingTime() {
  if (!props.userId || !props.workingTimeId) return
  await fetch(`http://localhost:4000/api/workingtimes/${props.workingTimeId}`, {
    method: 'DELETE'
  })
  workingTime.value = null
}
onMounted(getWorkingTime)
</script>

<style scoped>
.workingtime-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 2rem;
  color: #222;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}
input {
  margin: 0.5em 0;
  padding: 0.5em;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}
button {
  margin-right: 0.5em;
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
button:hover {
  background: #1742a0;
}
</style>
