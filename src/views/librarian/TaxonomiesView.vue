<script setup>
import { reactive } from 'vue'
import CategoryManager from '../../components/admin/CategoryManager.vue'
import { useStaff } from './useStaff'
import './staff.css'

const { api, t, q, rows, error, busy, load, run } = useStaff('/staff/authors')
const form = reactive({ id: null, name: '', bio: '' })
const reset = () => Object.assign(form, { id: null, name: '', bio: '' })

async function save() {
  const body = { name: form.name.trim(), bio: form.bio.trim() || null }
  if (await run(() => (form.id ? api.put(`/staff/authors/${form.id}`, body) : api.post('/staff/authors', body)))) reset()
}
function remove(a) {
  if (window.confirm(t(`Delete ${a.name}?`, `លុប ${a.name}?`))) run(() => api.delete(`/staff/authors/${a.id}`))
}
</script>

<template>
  <main class="adm-content st">
    <CategoryManager />
    <section class="card st">
      <h2>{{ t('Authors', 'អ្នកនិពន្ធ') }}</h2>
      <form class="bar" @submit.prevent="save">
        <input v-model="form.name" required maxlength="150" :placeholder="t('Name', 'ឈ្មោះ')" />
        <input v-model="form.bio" maxlength="2000" :placeholder="t('Bio', 'ប្រវត្តិសង្ខេប')" />
        <button type="submit" class="main" :disabled="busy">{{ form.id ? t('Save', 'រក្សាទុក') : t('Add', 'បន្ថែម') }}</button>
        <button v-if="form.id" type="button" @click="reset">{{ t('Cancel', 'បោះបង់') }}</button>
      </form>
      <input v-model="q" type="search" :placeholder="t('Search authors', 'ស្វែងរកអ្នកនិពន្ធ')" @input="load" />
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <table>
        <tbody>
          <tr v-if="!rows.length"><td>{{ t('No authors.', 'មិនមានអ្នកនិពន្ធ។') }}</td></tr>
          <tr v-for="a in rows" :key="a.id">
            <td><b>{{ a.name }}</b><br /><small>{{ a.bio }}</small></td>
            <td><div class="bar">
              <button type="button" @click="Object.assign(form, { id: a.id, name: a.name, bio: a.bio || '' })">{{ t('Edit', 'កែ') }}</button>
              <button type="button" :disabled="busy" @click="remove(a)">{{ t('Delete', 'លុប') }}</button>
            </div></td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
