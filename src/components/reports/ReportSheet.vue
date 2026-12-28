<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  report: { type: Object, required: true },
  t: { type: Object, required: true },
  sort: { type: String, default: '' },
  dir: { type: String, default: 'asc' },
  pageSize: { type: Number, default: 0 }, // 0 = all rows (preview and print)
  sortable: Boolean,
})
defineEmits(['sort'])

const page = ref(1)
watch(() => props.report, () => { page.value = 1 })

const total = computed(() => props.report.rows.length)
const pages = computed(() => (props.pageSize ? Math.max(1, Math.ceil(total.value / props.pageSize)) : 1))
const start = computed(() => (props.pageSize ? (page.value - 1) * props.pageSize : 0))
const rows = computed(() => (props.pageSize ? props.report.rows.slice(start.value, start.value + props.pageSize) : props.report.rows))
const percent = (row) => (row.total_copies ? Math.min(100, Math.round((row.available_copies / row.total_copies) * 100)) : 0)
</script>

<template>
  <div class="rs">
    <ul class="rs-stats">
      <li v-for="s in report.summary" :key="s.label">
        <span>{{ s.label }}</span>
        <strong>{{ s.value }}</strong>
      </li>
    </ul>

    <section class="rs-card">
      <header class="rs-head">
        <div>
          <h3>{{ report.title }}</h3>
          <p>Chenla University Library · {{ t.generated }}: {{ report.generated_at }}</p>
        </div>
        <p>{{ total }} {{ t.records }}</p>
      </header>

      <div class="rs-scroll">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th v-for="c in report.columns" :key="c.key" :class="{ num: c.num }"
                :aria-sort="sort === c.key ? (dir === 'asc' ? 'ascending' : 'descending') : undefined">
                <button v-if="sortable" type="button" @click="$emit('sort', c.key)">
                  {{ c.label }}<span v-if="sort === c.key">{{ dir === 'asc' ? ' ▲' : ' ▼' }}</span>
                </button>
                <template v-else>{{ c.label }}</template>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!total">
              <td :colspan="report.columns.length + 1" class="rs-empty">{{ t.empty }}</td>
            </tr>
            <tr v-for="(row, i) in rows" :key="start + i">
              <td class="muted">{{ start + i + 1 }}</td>
              <td v-for="c in report.columns" :key="c.key" :class="{ num: c.num, muted: c.key === 'isbn', strong: c.key === 'title' }">
                <span v-if="c.key === 'status'" class="badge" :class="row.status_code">{{ row.status }}</span>
                <span v-else-if="c.key === 'available_copies'" class="stock">
                  {{ row[c.key] }}
                  <i aria-hidden="true"><b :style="{ width: percent(row) + '%' }"></b></i>
                </span>
                <template v-else>{{ row[c.key] }}</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer v-if="pageSize && total" class="rs-pager">
      <p>{{ t.showing }} {{ start + 1 }}–{{ start + rows.length }} / {{ total }}</p>
      <button type="button" :disabled="page === 1" :aria-label="t.prev" @click="page--">‹</button>
      <button v-for="n in pages" :key="n" type="button" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
      <button type="button" :disabled="page === pages" :aria-label="t.next" @click="page++">›</button>
    </footer>
  </div>
</template>

<style scoped>
.rs { display: flex; flex-direction: column; gap: 1rem; color: #15263f; }
p, h3 { margin: 0; }
.rs-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 1rem; list-style: none; margin: 0; padding: 0; }
.rs-stats li { display: flex; flex-direction: column; gap: 0.25rem; padding: 1rem 1.25rem; background: #fff; border: 1px solid #e4e8ee; border-left: 4px solid #8a1538; border-radius: 8px; }
.rs-stats span { font-size: 0.8rem; color: #6b7280; }
.rs-stats strong { font-size: 1.6rem; }
.rs-card { background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; padding: 1.5rem; }
.rs-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
.rs-head h3 { font-size: 1rem; }
.rs-head p { font-size: 0.75rem; color: #4a5568; }
.rs-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
th, td { padding: 0 1rem; text-align: left; }
th { height: 40px; background: #f5f7fa; color: #6b7280; font-size: 0.6875rem; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
th button { background: none; border: 0; padding: 0; font: inherit; color: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer; }
td { height: 56px; border-top: 1px solid #e5e7eb; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.muted { color: #6b7280; }
.strong { font-weight: 600; }
.rs-empty { text-align: center; color: #6b7280; }
.stock { display: inline-flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.stock i { display: block; width: 56px; height: 4px; background: #e5e7eb; border-radius: 4px; overflow: hidden; }
.stock b { display: block; height: 100%; background: #1b6b45; }
.badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; white-space: nowrap; }
.badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.badge.out { background: #fee2e2; color: #b91c1c; }
.badge.low { background: #fef3c7; color: #92400e; }
.rs-pager { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.rs-pager p { flex: 1; font-size: 0.75rem; color: #4a5568; }
.rs-pager button { min-width: 28px; height: 28px; border: 1px solid #e5e7eb; border-radius: 4px; background: #fff; color: #15263f; font: 600 0.6875rem inherit; font-family: inherit; cursor: pointer; }
.rs-pager button.on { background: #15263f; color: #fff; }
.rs-pager button:disabled { opacity: 0.4; cursor: default; }
@media print {
  .rs-stats li, .rs-card { break-inside: auto; }
  .rs-card { border: 0; padding: 0; }
  .rs-scroll { overflow: visible; }
  th, .badge, .stock i, .stock b { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  th, td { padding: 0 0.4rem; }
  td { height: 32px; font-size: 0.75rem; }
  tr { break-inside: avoid; }
}
</style>