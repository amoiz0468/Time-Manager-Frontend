<template>
  <div class="user-card">
    <h2>User Info</h2>
    <div v-if="user">
      <p><strong>ID:</strong> {{ user.id }}</p>
      <p><strong>Name:</strong> {{ user.username }}</p>
      <p><strong>Email:</strong> {{ user.email }}</p>
      <button @click="editMode = true">Edit</button>
      <button @click="deleteUser">Delete</button>
    </div>
    <div v-else>
      <p>No user selected.</p>
    </div>
    <div v-if="editMode">
      <h3>Edit User</h3>
      <form @submit.prevent="updateUser">
        <input v-model="form.username" placeholder="Username" />
        <input v-model="form.email" placeholder="Email" />
        <button type="submit">Save</button>
        <button type="button" @click="editMode = false">Cancel</button>
      </form>
    </div>
    <div>
      <h3>Create User</h3>
      <form @submit.prevent="createUser">
        <input v-model="newUser.username" placeholder="Username" />
        <input v-model="newUser.email" placeholder="Email" />
        <button type="submit">Create</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const props = defineProps({ userId: Number })
const user = ref(null)
const editMode = ref(false)
const form = ref({ username: '', email: '' })
const newUser = ref({ username: '', email: '' })

async function getUser() {
  if (!props.userId) return
  const res = await fetch(`http://localhost:4000/api/users/${props.userId}`)
  const json = await res.json()
  user.value = json.data
  form.value.username = user.value.username
  form.value.email = user.value.email
}
async function createUser() {
  const res = await fetch(`http://localhost:4000/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: newUser.value })
  })
  const json = await res.json()
  user.value = json.data
  newUser.value = { username: '', email: '' }
}
async function updateUser() {
  if (!props.userId) return
  const res = await fetch(`http://localhost:4000/api/users/${props.userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: form.value })
  })
  const json = await res.json()
  user.value = json.data
  editMode.value = false
}
async function deleteUser() {
  if (!props.userId) return
  await fetch(`http://localhost:4000/api/users/${props.userId}`, {
    method: 'DELETE'
  })
  user.value = null
}
onMounted(getUser)
</script>

<style scoped>
.user-card {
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
