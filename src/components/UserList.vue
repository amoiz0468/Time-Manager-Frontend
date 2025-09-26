<template>
  <div class="user-cards">
    <div v-if="users.length === 0" class="empty-message">No users found.</div>
    <div v-for="user in users" :key="user.id" class="user-card" @click="$emit('user-click', user)">
      <div class="user-card-top">
        <div class="user-avatar">{{ getInitials(user.username || user.name) }}</div>
        <div class="user-info">
          <div class="user-name">{{ user.username || user.name }}</div>
          <div class="user-role">{{ user.role || 'Developer' }}</div>
        </div>
        <div class="user-menu">
          <button class="menu-btn" @click.stop="toggleMenu(user.id)">⋮</button>
          <div v-if="menuOpen === user.id" class="menu-dropdown">
            <div class="menu-item" @click.stop="$emit('edit-user', user)">✏️ Edit</div>
            <div class="menu-item delete" @click.stop="$emit('delete-user', user.id)">🗑️ Delete</div>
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
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({
  users: {
    type: Array,
    default: () => []
  }
})
const menuOpen = ref(null)
function toggleMenu(id) {
  menuOpen.value = menuOpen.value === id ? null : id
}
function getInitials(name) {
  if (!name) return ''
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
}
</script>

<style scoped>
/* User cards grid */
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
  transition: background 0.2s, color 0.2s;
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
.status-badge.inactive {
  background: #f1f5f9;
  color: #64748b;
}
.status-badge.clocked {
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
</style>
