<template>
  <DashboardLayout>
    <UserList
      :users="users"
      @edit-user="openEditModal"
      @delete-user="handleDelete"
      @user-click="goToUserInsights"
    />
    <UserModal
      v-if="showModal"
      :user="editUser"
      :isEdit="isEdit"
      @save="handleSave"
      @close="showModal = false"
    />
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from './DashboardLayout.vue'
import UserList from './UserList.vue'
import UserModal from './UserModal.vue'

const users = ref([])
const showModal = ref(false)
const editUser = ref(null)
const isEdit = ref(false)
const router = useRouter()

const API_URL = 'http://localhost:4000/api/users'

async function fetchUsers() {
  try {
    const res = await fetch(API_URL)
    const json = await res.json()
    users.value = json.data || []
  } catch (e) {
    users.value = []
  }
}
function openEditModal(user) {
  editUser.value = user
  isEdit.value = true
  showModal.value = true
}
async function handleSave(userData) {
  const payload = {
    user: {
      username: userData.username || userData.name,
      email: userData.email
    }
  }
  if (isEdit.value && editUser.value) {
    await fetch(`${API_URL}/${editUser.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } else {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  }
  showModal.value = false
  await fetchUsers()
}
async function handleDelete(userId) {
  await fetch(`${API_URL}/${userId}`, { method: 'DELETE' })
  await fetchUsers()
}
function goToUserInsights(user) {
  router.push(`/user/${user.id}`)
}
onMounted(fetchUsers)
</script>
