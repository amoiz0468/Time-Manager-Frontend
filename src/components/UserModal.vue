<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2>{{ isEdit ? 'Edit User' : 'Create User' }}</h2>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>Name</label>
          <input v-model="form.name" required />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" required />
        </div>
        <div class="modal-actions">
          <button type="submit" class="save-btn">{{ isEdit ? 'Update' : 'Create' }}</button>
          <button type="button" class="cancel-btn" @click="$emit('close')">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch, toRefs } from 'vue'
const props = defineProps({
  user: Object,
  isEdit: Boolean
})
const emit = defineEmits(['save', 'close'])
const form = reactive({
  name: '',
  email: ''
})
watch(() => props.user, (val) => {
  if (val) {
    form.name = val.name
    form.email = val.email
  } else {
    form.name = ''
    form.email = ''
  }
}, { immediate: true })
function handleSubmit() {
  emit('save', { ...form })
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(16,22,36,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-content {
  background: #232a3d;
  border-radius: 12px;
  padding: 2rem 2.5rem;
  box-shadow: 0 4px 32px rgba(37,99,235,0.15);
  min-width: 350px;
  color: #e2e8f0;
}
.modal-content h2 {
  color: #e2e8f0;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}
.form-group {
  margin-bottom: 1.2rem;
}
.form-group label {
  display: block;
  margin-bottom: 0.4rem;
  color: #94a3b8;
  font-weight: 500;
}
.form-group input {
  width: 100%;
  padding: 0.6em;
  border: 1px solid #232a3d;
  border-radius: 5px;
  font-size: 1em;
  background: #151b2b;
  color: #e2e8f0;
}
.form-group input:focus {
  outline: 2px solid #2563eb;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1em;
  margin-top: 1.5em;
}
.save-btn {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 0.6em 1.5em;
  font-weight: 600;
  cursor: pointer;
}
.save-btn:hover {
  background: #1742a0;
}
.cancel-btn {
  background: #232a3d;
  color: #2563eb;
  border: 1px solid #2563eb;
  border-radius: 5px;
  padding: 0.6em 1.5em;
  font-weight: 600;
  cursor: pointer;
}
.cancel-btn:hover {
  background: #151b2b;
}
</style>
