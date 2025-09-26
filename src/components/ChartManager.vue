<template>
  <div class="insights-section-card">
    <h3 class="section-title">Working Time Insights</h3>
    <div class="toolbar">
      <!-- <router-link class="btn ghost" :to="`/workingTimes/${userId}`">← Back to Working Times</router-link> -->
      <!-- <router-link class="btn ghost" :to="`/clock/${userId}`">Open Clock Manager</router-link> -->
    </div>
    <BarChart :userId="userId" />
    <LineChart :userId="userId" />
    <PieChart :userId="userId" />
  </div>
</template>

<script setup>
import BarChart from './BarChart.vue'
import LineChart from './LineChart.vue'
import PieChart from './PieChart.vue'
const props = defineProps({ userId: Number })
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
</style>
