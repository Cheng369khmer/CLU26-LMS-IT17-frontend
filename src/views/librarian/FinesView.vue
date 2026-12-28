<script setup>
import { ref, watch } from 'vue'
import { useStaff } from './useStaff'
import './staff.css'

const props = defineProps({ initial: { type: String, default: 'unpaid' } })
const status = ref(props.initial)
const { api, t, q, res, rows, error, busy, load, run, date } = useStaff('/staff/fines', () => ({ status: status.value }))
watch(() => props.initial, (v) => { status.value = v })
watch(status, load)

const tabs = [['unpaid', 'Unpaid', 'មិនទាន់បង់'], ['paid', 'Paid', 'បានបង់'], ['waived', 'Waived', 'លើកលែង']]

function settle(f, action) {
  const question = action === 'pay'
    ? t(`Record payment of ${f.amount} ៛?`, `កត់ត្រាការបង់ ${f.amount} ៛?`)
    : t(`Waive ${f.amount} ៛?`, `លើកលែង ${f.amount} ៛?`)
  if (window.confirm(question)) run(() => api.post(`/staff/fines/${f.id}/${action}`))
}
</script>

<template>
  <main class="adm-content st">
    <div class="bar">
      <button v-for="[key, en, km] in tabs" :key="key" type="button" :class="{ on: status === key }" @click="status = key">{{ t(en, km) }}</button>
      <input v-model="q" type="search" :placeholder="t('Search student', 'ស្វែងរកនិស្សិត')" @input="load" />
      <b>{{ t('Total', 'សរុប') }}: {{ Number(res.total || 0).toLocaleString() }} ៛</b>
    </div>
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <section class="card">
      <table>
        <thead><tr><th>{{ t('Student', 'និស្សិត') }}</th><th>{{ t('Reason', 'មូលហេតុ') }}</th><th>៛</th><th>{{ t('Paid on', 'ថ្ងៃបង់') }}</th><th></th></tr></thead>
        <tbody>
          <tr v-if="!rows.length"><td colspan="5">{{ t('No fines.', 'មិនមានពិន័យ។') }}</td></tr>
          <tr v-for="f in rows" :key="f.id">
            <td>{{ f.full_name }}</td><td>{{ f.reason }}</td><td>{{ Number(f.amount).toLocaleString() }}</td><td>{{ date(f.paid_at) }}</td>
            <td>
              <div v-if="status === 'unpaid'" class="bar">
                <button type="button" class="main" :disabled="busy" @click="settle(f, 'pay')">{{ t('Paid', 'បានបង់') }}</button>
                <button type="button" :disabled="busy" @click="settle(f, 'waive')">{{ t('Waive', 'លើកលែង') }}</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
