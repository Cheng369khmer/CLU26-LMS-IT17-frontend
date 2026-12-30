<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../../services/api'

const emit = defineEmits(['changed'])
const items = ref([])
const form = reactive({ id: null, name_en: '', name_kh: '' })
const error = ref('')
const busy = ref(false)

async function load() {
  items.value = (await api.get('/staff/categories-manage')).data
}
function reset() {
  Object.assign(form, { id: null, name_en: '', name_kh: '' })
}
async function run(action) {
  busy.value = true
  error.value = ''
  try {
    await action()
    reset()
    await load()
    emit('changed')
  } catch (e) {
    error.value = e.message
  }
  busy.value = false
}
const save = () => run(() => form.id
  ? api.put(`/staff/categories/${form.id}`, { name_en: form.name_en, name_kh: form.name_kh })
  : api.post('/staff/categories', { name: form.name_en, name_km: form.name_kh }))
function remove(c) {
  if (window.confirm(`Delete "${c.name_en}"?`)) run(() => api.delete(`/staff/categories/${c.id}`))
}
onMounted(() => load().catch((e) => { error.value = e.message }))
</script>

<template>
  <details class="cm">
    <summary>Manage categories / គ្រប់គ្រងប្រភេទ</summary>
    <form @submit.prevent="save">
      <input v-model.trim="form.name_en" required maxlength="150" placeholder="Name (English)" />
      <input v-model.trim="form.name_kh" maxlength="150" placeholder="ឈ្មោះ (ខ្មែរ)" />
      <button :disabled="busy">{{ form.id ? 'Save' : 'Add' }}</button>
      <button v-if="form.id" type="button" @click="reset">Cancel</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <ul>
      <li v-for="c in items" :key="c.id">
        <span>{{ c.name_en }} {{ c.name_kh ? `— ${c.name_kh}` : '' }}</span>
        <button type="button" @click="Object.assign(form, { ...c, name_kh: c.name_kh ?? '' })">Edit</button>
        <button type="button" :disabled="busy" @click="remove(c)">Delete</button>
      </li>
    </ul>
  </details>
</template>

<style scoped>
.cm { background: #fff; border: 1px solid #e5e7ee; border-radius: 8px; padding: 14px; margin: 12px 0; }
summary { cursor: pointer; font-weight: 600; }
form, li { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 10px; }
ul { list-style: none; padding: 0; } li span { flex: 1; }
input, button { padding: 8px 12px; border: 1px solid #d8dbe3; border-radius: 7px; background: #fff; font: inherit; }
</style>
