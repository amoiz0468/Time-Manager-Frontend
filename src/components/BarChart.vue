<template>
  <div class="bar-chart">
    <div class="chart-header">
      <span class="icon">🗓️</span>
      <span class="title">Weekly Hours Overview</span>
      <div class="spacer"></div>
      <select v-model="weekOffset" class="range-select" @change="renderChart">
        <option :value="0">This week</option>
        <option :value="-1">Last week</option>
        <option :value="-2">-2 weeks</option>
      </select>
    </div>
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'
const props = defineProps({ userId: Number })
const canvas = ref(null)
const weekOffset = ref(0)

async function fetchData() {
  // Build weekly range
  const now = new Date()
  const currentDay = now.getDay() || 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - currentDay + 1 + (weekOffset.value*7))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const labelsArr = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const scheduled = { Mon:0, Tue:0, Wed:0, Thu:0, Fri:0, Sat:0, Sun:0 }
  const worked = { Mon:0, Tue:0, Wed:0, Thu:0, Fri:0, Sat:0, Sun:0 }

  // Fetch scheduled working times
  const wtRes = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}`)
  const wtJson = await wtRes.json()
  const wts = wtJson.data || []
  wts.forEach(w => {
    if (!w.start || !w.end) return
    const s = new Date(w.start.replace(' ', 'T'))
    const e = new Date(w.end.replace(' ', 'T'))
    if (s >= monday && s <= sunday) {
      const hours = Math.max(0, (e - s) / (1000*60*60))
      const idx = s.getDay()
      const key = labelsArr[idx === 0 ? 6 : idx-1]
      scheduled[key] += hours
    }
  })

  // Fetch clocks and compute actual worked hours
  const cRes = await fetch(`http://localhost:4000/api/clocks/${props.userId}`)
  const cJson = await cRes.json()
  const clocks = (cJson.data || []).sort((a,b)=> new Date(a.time) - new Date(b.time))
  for (let i=0; i<clocks.length-1; i+=2) {
    const cin = clocks[i]
    const cout = clocks[i+1]
    if (!cin || !cout || !cin.status || cout.status) continue
    const s = new Date(cin.time)
    const e = new Date(cout.time)
    if (s >= monday && s <= sunday) {
      const hours = Math.max(0, (e - s) / (1000*60*60))
      const idx = s.getDay()
      const key = labelsArr[idx === 0 ? 6 : idx-1]
      worked[key] += hours
    }
  }

  // Compute idle (scheduled - worked, clamped >= 0)
  const idle = {}
  labelsArr.forEach(k => { idle[k] = Math.max(0, (scheduled[k] || 0) - (worked[k] || 0)) })
  return { worked, idle }
}
function renderChart() {
  fetchData().then(({worked, idle}) => {
    new Chart(canvas.value, {
      type: 'bar',
      data: {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [
          {
            label: 'Worked',
            data: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => worked[d] || 0),
            backgroundColor: '#2563eb'
          },
          {
            label: 'Free (Scheduled)',
            data: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => idle[d] || 0),
            backgroundColor: '#e5e7eb'
          }
        ]
      },
      options: {
        plugins: { legend: { display: true } },
        responsive: true,
        scales: {
          x: { stacked: true, ticks: { color: '#222' } },
          y: { stacked: true, ticks: { color: '#222' } }
        }
      }
    })
  })
}
onMounted(renderChart)
watch(() => props.userId, renderChart)
</script>

<style scoped>
.bar-chart {
  margin-top: 1.5rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 1.5rem 2rem;
  border: 1px solid #e5e7eb;
}
.chart-header { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.6rem; }
.chart-header .title { font-weight: 800; color: #111827; }
.chart-header .spacer { flex: 1; }
.range-select { border: 1px solid #e5e7eb; border-radius: 8px; padding: 0.3rem 0.6rem; }
canvas {
  width: 100% !important;
  max-width: 600px;
  height: 300px !important;
}
</style>
