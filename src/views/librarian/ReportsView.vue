<template>
  <div class="rp">
    <div class="rp-bar rp-noprint">
      <div class="rp-seg">
        <button v-for="p in ['today', 'week', 'month', 'custom']" :key="p" type="button" :class="{ on: period === p }" :aria-pressed="period === p" @click="period = p">{{ t(p) }}</button>
      </div>
      <div v-if="period === 'custom'" class="rp-dates">
        <input v-model="from" type="date" :max="to" :aria-label="t('from')" />
        <input v-model="to" type="date" :min="from" :aria-label="t('to')" />
      </div>
      <div class="rp-export">
        <button type="button" :disabled="status !== 'ready'" @click="printPage">{{ t('pdf') }}</button>
        <button type="button" :disabled="status !== 'ready'" @click="exportCsv">{{ t('excel') }}</button>
      </div>
    </div>

    <div class="rp-pills rp-noprint">
      <button v-for="k in ['borrow', 'popular', 'students', 'fines', 'stock']" :key="k" type="button" :class="{ on: tab === k }" :aria-pressed="tab === k" @click="tab = k">{{ t(k) }}</button>
    </div>

    <p v-if="status !== 'ready'" class="rp-note" role="status">
      {{ t(status) }}
      <button v-if="status === 'error'" type="button" @click="load">{{ t('retry') }}</button>
    </p>

    <template v-else>
      <div class="rp-row">
        <section v-if="show('borrow')" class="rp-card rp-trend">
          <header>
            <h2>{{ t('trend') }}</h2>
            <span><i />{{ t('borrowed') }} <i class="alt" />{{ t('returned') }}</span>
          </header>
          <p v-if="!data.trend.length" class="rp-empty">{{ t('empty') }}</p>
          <div v-else class="rp-chart">
            <div v-for="d in data.trend" :key="d.date" class="rp-day">
              <div class="rp-bars">
                <b :style="{ height: height(d.borrowed) }" :title="`${t('borrowed')}: ${d.borrowed}`" />
                <b class="alt" :style="{ height: height(d.returned) }" :title="`${t('returned')}: ${d.returned}`" />
              </div>
              <small>{{ dayLabel(d.date) }}</small>
            </div>
          </div>
        </section>

        <section v-if="show('borrow') || tab === 'fines'" class="rp-card rp-summary">
          <h2>{{ t('summary') }}</h2>
          <dl>
            <div v-for="[label, value] in summary" :key="label"><dt>{{ t(label) }}</dt><dd>{{ value }}</dd></div>
          </dl>
        </section>
      </div>

      <div class="rp-row">
        <template v-for="k in ['popular', 'students']" :key="k">
          <section v-if="show(k)" class="rp-card">
            <h2>{{ t(k) }}</h2>
            <p v-if="!data[k].length" class="rp-empty">{{ t('empty') }}</p>
            <ol v-else>
              <li v-for="([name, n], i) in data[k]" :key="i"><span>{{ name }}</span><strong>{{ n }} {{ t('loans') }}</strong></li>
            </ol>
          </section>
        </template>
        <section v-if="show('stock')" class="rp-card">
          <h2>{{ t('stockTitle') }}</h2>
          <p v-if="!data.stock.length" class="rp-empty">{{ t('empty') }}</p>
          <div v-for="[name, pct] in data.stock" :key="name" class="rp-stock">
            <p><span>{{ name }}</span><small>{{ pct }}%</small></p>
            <div><b :style="{ width: pct + '%' }" /></div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const { t: translate, locale } = useI18n()
const t = (key) => translate(`librarianReports.${key}`)

const period = ref('week')
const tab = ref('borrow')
const from = ref('')
const to = ref('')
const report = ref(null)
const status = ref('loading')
let latest = 0

async function load() {
  const id = ++latest
  report.value = null
  const custom = period.value === 'custom'
  if (custom && !(from.value && to.value)) {
    status.value = 'pickDates'
    return
  }
  status.value = 'loading'
  try {
    const params = new URLSearchParams({ period: period.value, ...(custom && { from: from.value, to: to.value }) })
    const res = await api.get(`/staff/reports?${params}`)
    if (id !== latest) return
    if (!Array.isArray(res?.data?.trend)) throw new Error('Unexpected report response')
    report.value = res.data
    status.value = 'ready'
  } catch {
    if (id === latest) status.value = 'error'
  }
}
watch([period, from, to], load, { immediate: true })

const data = computed(() => ({
  trend: report.value?.trend ?? [],
  popular: (report.value?.popular ?? []).map((r) => [r.title, r.loans]),
  students: (report.value?.students ?? []).map((r) => [r.name, r.loans]),
  stock: (report.value?.stock ?? []).map((r) => [r.category, r.percent]),
}))

const sum = (k) => data.value.trend.reduce((n, d) => n + Number(d[k] || 0), 0)
const max = computed(() => Math.max(1, ...data.value.trend.flatMap((d) => [d.borrowed, d.returned])))
const height = (v) => `${(v / max.value) * 100}%`
const show = (k) => tab.value === 'borrow' || tab.value === k

const formats = { today: { day: 'numeric', month: 'short' }, week: { weekday: 'short' }, month: { day: 'numeric' }, custom: { day: 'numeric', month: 'numeric' } }
const dayLabel = (date) => new Date(`${date}T00:00:00`).toLocaleDateString(locale.value === 'km' ? 'km-KH' : 'en-GB', formats[period.value])

const summary = computed(() => {
  const out = sum('borrowed')
  const back = sum('returned')
  const days = report.value?.avg_loan_days
  const fines = report.value?.fines_collected
  return [
    ['totalOut', out],
    ['totalIn', back],
    ['duration', days == null ? '–' : `${days} ${t('days')}`],
    ['rate', out ? `${Math.round((back / out) * 100)}%` : '–'],
    ['collected', fines == null ? '–' : `$${Number(fines).toFixed(2)}`],
  ]
})

const printPage = () => window.print()

function exportCsv() {
  const { trend, popular, students, stock } = data.value
  const rows = [
    [t('trend'), t('borrowed'), t('returned')],
    ...trend.map((d) => [d.date, d.borrowed, d.returned]),
    [t('summary')],
    ...summary.value.map(([k, v]) => [t(k), v]),
    [t('popular')], ...popular,
    [t('students')], ...students,
    [t('stockTitle'), '%'], ...stock,
  ]
  const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'library-report.csv' })
  a.click()
  URL.revokeObjectURL(url)
}
</script>