<template>
  <div class="line-chart">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import Chart from 'chart.js/auto'
const props = defineProps({ userId: Number })
const canvas = ref(null)

async function fetchData() {
  // Aggregate actual hours from clocks grouped by day
  const res = await fetch(`http://localhost:4000/api/clocks/${props.userId}`)
  const json = await res.json()
  const clocks = json.data || []
  const perDay = {}
  // Sort by time and pair in/out entries
  clocks.sort((a,b)=>new Date(a.time) - new Date(b.time))
  for (let i=0; i<clocks.length-1; i+=2) {
    const startC = clocks[i]
    const endC = clocks[i+1]
    if (!startC || !endC || !startC.status || endC.status) continue
    const start = new Date(startC.time)
    const end = new Date(endC.time)
    const day = start.toISOString().slice(0,10)
    const hours = Math.max(0, (end - start) / (1000*60*60))
    perDay[day] = (perDay[day] || 0) + hours
  }
  return perDay
}
function renderChart() {
  fetchData().then(perDay => {
    new Chart(canvas.value, {
      type: 'line',
      data: {
        labels: Object.keys(perDay),
        datasets: [{
          label: 'Work Hours per Day',
          data: Object.values(perDay),
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.2)',
          fill: true
        }]
      },
      options: {
        plugins: { legend: { display: true } },
        scales: { x: { ticks: { color: '#222' } }, y: { ticks: { color: '#222' } } }
      }
    })
  })
}
onMounted(renderChart)
watch(() => props.userId, renderChart)
</script>

<style scoped>
.line-chart {
  margin-top: 1.5rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(37,99,235,0.07);
  padding: 1.5rem 2rem;
  border: 1px solid #e5e7eb;
}
canvas {
  width: 100% !important;
  max-width: 600px;
  height: 300px !important;
}
</style>
