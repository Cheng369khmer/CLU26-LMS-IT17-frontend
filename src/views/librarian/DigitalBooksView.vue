<script setup>
import { reactive, ref } from 'vue'
import { useStaff } from './useStaff'
import './staff.css'

defineProps({ listOnly: Boolean })
const { api, t, q, rows, error, busy, load, run, date } = useStaff('/staff/digital-books')
const form = reactive({ title: '', access_level: 'members' })
const picker = ref(null)

async function upload() {
  const body = new FormData()
  body.append('title', form.title.trim())
  body.append('access_level', form.access_level)
  body.append('file', picker.value.files[0])
  if (await run(() => api.post('/staff/digital-books', body))) {
    form.title = ''
    picker.value.value = ''
  }
}
function remove(b) {
  if (window.confirm(t(`Delete ${b.title}?`, `លុប ${b.title}?`))) run(() => api.delete(`/staff/digital-books/${b.id}`))
}
</script>

<template>
  <main class="adm-content st">
    <form v-if="!listOnly" class="card bar" @submit.prevent="upload">
      <input v-model="form.title" required maxlength="255" :placeholder="t('Title', 'ចំណងជើង')" />
      <select v-model="form.access_level" :aria-label="t('Access', 'សិទ្ធិអាន')">
        <option value="members">{{ t('Members', 'សមាជិក') }}</option>
        <option value="public">{{ t('Public', 'សាធារណៈ') }}</option>
      </select>
      <input ref="picker" type="file" accept=".pdf" required />
      <button type="submit" class="main" :disabled="busy">{{ busy ? t('Uploading…', 'កំពុងបញ្ចូល…') : t('Upload', 'បញ្ចូល') }}</button>
    </form>
    <input v-model="q" type="search" :placeholder="t('Search', 'ស្វែងរក')" @input="load" />
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <section class="card">
      <table>
        <thead><tr><th>{{ t('Title', 'ចំណងជើង') }}</th><th>{{ t('Type', 'ប្រភេទ') }}</th><th>{{ t('Access', 'សិទ្ធិ') }}</th><th>{{ t('Added', 'ថ្ងៃបញ្ចូល') }}</th><th></th></tr></thead>
        <tbody>
          <tr v-if="!rows.length"><td colspan="5">{{ t('No digital books yet.', 'មិនទាន់មានសៀវភៅឌីជីថល។') }}</td></tr>
          <tr v-for="b in rows" :key="b.id">
            <td>{{ b.title }}</td><td>{{ b.file_type.toUpperCase() }}</td><td>{{ b.access_level }}</td><td>{{ date(b.created_at) }}</td>
            <td><div class="bar">
              <router-link v-if="b.file_type === 'pdf'" :to="`/digital-books/${b.id}`">{{ t('View', 'មើល') }}</router-link>
              <button type="button" :disabled="busy" @click="remove(b)">{{ t('Delete', 'លុប') }}</button>
            </div></td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
