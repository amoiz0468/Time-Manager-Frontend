<template>
  <div class="pie-chart">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'
const props = defineProps({ userId: Number })
const canvas = ref(null)

async function fetchData() {
  // Compare Worked vs Free for current week
  const labelsArr = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const now = new Date()
  const currentDay = now.getDay() || 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - currentDay + 1)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  let scheduled = 0, worked = 0
  const wtRes = await fetch(`http://localhost:4000/api/workingtimes/${props.userId}`)
  const wtJson = await wtRes.json()
  (wtJson.data || []).forEach(w => {
    if (!w.start || !w.end) return
    const s = new Date(w.start.replace(' ', 'T'))
    const e = new Date(w.end.replace(' ', 'T'))
    if (s >= monday && s <= sunday) scheduled += Math.max(0, (e - s) / (1000*60*60))
  })
  const cRes = await fetch(`http://localhost:4000/api/clocks/${props.userId}`)
  const clocks = (await cRes.json()).data || []
  clocks.sort((a,b)=> new Date(a.time) - new Date(b.time))
  for (let i=0;i<clocks.length-1;i+=2) {
    const cin = clocks[i], cout = clocks[i+1]
    if (!cin || !cout || !cin.status || cout.status) continue
    const s = new Date(cin.time)
    const e = new Date(cout.time)
    if (s >= monday && s <= sunday) worked += Math.max(0,(e-s)/(1000*60*60))
  }
  worked = Math.round(worked * 100) / 100
  const free = Math.max(0, scheduled - worked)
  return { worked, free }
}
// Helper to get ISO week number
function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1))
  return Math.ceil((((d - yearStart) / 86400000) + 1)/7)
}
function renderChart() {
  fetchData().then(({worked, free}) => {
    const total = Object.values(perWeek).reduce((a,b) => a+b, 0)
    new Chart(canvas.value, {
      type: 'pie',
      data: {
        labels: ['Worked','Free'],
        datasets: [{
          label: 'Hours This Week',
          data: [worked, free],
          backgroundColor: ['#2563eb', '#e5e7eb']
        }]
      },
      options: {
        plugins: { legend: { labels: { color: '#222' } } }
      }
    })
  })
}
onMounted(renderChart)
watch(() => props.userId, renderChart)
</script>

<style scoped>
.pie-chart {
  margin-top: 1.5rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 1.5rem 2rem;
  border: 1px solid #e5e7eb;
}
canvas {
  width: 100% !important;
  max-width: 400px;
  height: 300px !important;
}
</style>
