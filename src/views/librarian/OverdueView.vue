<script setup>
import { computed } from 'vue'
import { useStaff } from './useStaff'
import './staff.css'

const { t, q, rows, error, load, date } = useStaff('/staff/circulation/loans', () => ({ overdue: 1 }))
const late = computed(() => rows.value.filter((r) => r.overdue))
const print = () => window.print()
</script>

<template>
  <main class="adm-content st">
    <div class="bar">
      <input v-model="q" type="search" :placeholder="t('Search', 'ស្វែងរក')" @input="load" />
      <button type="button" @click="print">{{ t('Print', 'បោះពុម្ព') }}</button>
      <RouterLink to="/librarian/fines">{{ t('Manage fines →', 'គ្រប់គ្រងពិន័យ →') }}</RouterLink>
    </div>
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <section class="card">
      <table>
        <thead><tr><th>{{ t('Student', 'និស្សិត') }}</th><th>{{ t('Book', 'សៀវភៅ') }}</th><th>Barcode</th><th>{{ t('Due', 'ត្រូវសង') }}</th></tr></thead>
        <tbody>
          <tr v-if="!late.length"><td colspan="4">{{ t('No overdue books.', 'គ្មានសៀវភៅហួសកំណត់។') }}</td></tr>
          <tr v-for="l in late" :key="l.id"><td>{{ l.member }}<br /><small>{{ l.card }}</small></td><td>{{ l.book }}</td><td>{{ l.barcode }}</td><td>{{ date(l.due_date) }}</td></tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
