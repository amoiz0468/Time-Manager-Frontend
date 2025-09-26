<template>
  <main class="main-area">
    <div class="main-header">
      <div>
        <h1 class="main-title">User Management</h1>
        <p class="main-subtitle">Manage your team members and track their activity</p>
      </div>
      <button class="add-user-btn" @click="$emit('create-user')">+ Add User</button>
    </div>
    <div class="main-content">
      <slot></slot>
    </div>
  </main>
</template>

<script setup>
// No script needed for layout
</script>

<style scoped>
/* Layout without sidebar */
body, html {
  min-height: 100vh;
  background: #f7f9fc;
  font-family: 'Segoe UI', Arial, sans-serif;
}
.main-area {
  padding: 0;
  background: #f7f9fc;
  min-height: 100vh;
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
  transition: background 0.2s, color 0.2s;
}
.add-user-btn:hover {
  background: #1742a0;
  color: #fff;
}
.main-content {
  padding: 2.5rem;
}
</style>
