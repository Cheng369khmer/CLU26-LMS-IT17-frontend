<script setup>
import { ref } from 'vue'
import { useStaff } from './useStaff'
import './staff.css'

const { api, t, q, rows, error, load, date } = useStaff('/staff/students')
const selected = ref(null)
const history = ref([])

async function show(s) {
  selected.value = s
  history.value = []
  try {
    const out = await api.get(`/staff/students/${s.id}/loans`)
    if (selected.value?.id === s.id) history.value = out.data
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <main class="adm-content st">
    <input v-model="q" type="search" :placeholder="t('Search name, ID or email', 'ស្វែងរកឈ្មោះ អត្តលេខ ឬ email')" @input="load" />
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <section class="card">
      <table>
        <thead><tr>
          <th>{{ t('ID', 'អត្តលេខ') }}</th><th>{{ t('Name', 'ឈ្មោះ') }}</th><th>{{ t('Faculty', 'មហាវិទ្យាល័យ') }}</th>
          <th>{{ t('Borrowing', 'កំពុងខ្ចី') }}</th><th>{{ t('Unpaid (៛)', 'ជំពាក់ (៛)') }}</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-if="!rows.length"><td colspan="6">{{ t('No students found.', 'រកមិនឃើញនិស្សិត។') }}</td></tr>
          <tr v-for="s in rows" :key="s.id">
            <td>{{ s.student_card_no || '—' }}</td><td>{{ s.full_name }}<br /><small>{{ s.email }}</small></td>
            <td>{{ s.faculty || '—' }}</td><td>{{ s.open_loans }}</td><td>{{ Number(s.unpaid).toLocaleString() }}</td>
            <td><button type="button" @click="show(s)">{{ t('History', 'ប្រវត្តិ') }}</button></td>
          </tr>
        </tbody>
      </table>
    </section>
    <section v-if="selected" class="card">
      <div class="bar"><b>{{ selected.full_name }}</b><button type="button" @click="selected = null">{{ t('Close', 'បិទ') }}</button></div>
      <p v-if="!history.length">{{ t('No borrowing history.', 'មិនមានប្រវត្តិខ្ចី។') }}</p>
      <table v-else>
        <thead><tr><th>{{ t('Book', 'សៀវភៅ') }}</th><th>{{ t('Borrowed', 'ថ្ងៃខ្ចី') }}</th><th>{{ t('Due', 'ត្រូវសង') }}</th><th>{{ t('Returned', 'ថ្ងៃសង') }}</th></tr></thead>
        <tbody><tr v-for="l in history" :key="l.id"><td>{{ l.title }}</td><td>{{ date(l.loan_date) }}</td><td>{{ date(l.due_date) }}</td><td>{{ date(l.return_date) }}</td></tr></tbody>
      </table>
    </section>
  </main>
</template>
