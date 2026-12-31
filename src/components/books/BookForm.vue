<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const props = defineProps({ book: { type: Object, default: null }, categories: { type: Array, required: true } })
const emit = defineEmits(['saved', 'cancel'])
const { locale } = useI18n()
const t = (en, km) => (locale.value === 'km' ? km : en)

// Category starts empty on purpose: staff must choose it.
const blank = () => ({
  title: '', author: '', publisher: '', isbn: '', category_id: '', language: 'English', edition: '',
  published_year: '', pages: '', total_copies: 1, shelf_location: '', description: '', is_borrowable: true,
})
const form = reactive(blank())
const kind = ref('physical')
const digital = computed(() => kind.value === 'digital')
const access = ref('members')
const pdf = ref(null)
if (props.book) {
  for (const k of Object.keys(form)) form[k] = props.book[k] ?? form[k]
}
const file = ref(null)
const preview = ref(props.book?.cover_url || '')
const error = ref('')
const busy = ref(false)

const digits = computed(() => String(form.isbn).replace(/[\s-]/g, ''))
const isbnOk = computed(() => /^\d{13}$/.test(digits.value))
const checkOk = computed(() => {
  if (!isbnOk.value) return false
  const sum = [...digits.value].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0)
  return sum % 10 === 0
})

// EAN-13 bars, drawn from the ISBN.
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
const R = L.map((c) => [...c].map((b) => (b === '1' ? '0' : '1')).join(''))
const G = R.map((c) => [...c].reverse().join(''))
const bars = computed(() => {
  if (!checkOk.value) return []
  const n = [...digits.value].map(Number)
  const left = n.slice(1, 7).map((d, i) => (PARITY[n[0]][i] === 'L' ? L[d] : G[d])).join('')
  const right = n.slice(7).map((d) => R[d]).join('')
  return [...`101${left}01010${right}101`].map((b, x) => (b === '1' ? x : -1)).filter((x) => x >= 0)
})
const barcode = ref(null)
function printLabel() {
  const w = window.open('', '_blank', 'width=400,height=300')
  if (!w) return
  w.document.write(`<body style="text-align:center;font-family:sans-serif">${barcode.value.outerHTML}<p>${digits.value}</p></body>`)
  w.document.close()
  w.focus()
  w.print()
}

function pick(e) {
  const f = e.target.files?.[0]
  if (!f) return
  if (!['image/jpeg', 'image/png'].includes(f.type) || f.size > 5 * 1024 * 1024) {
    error.value = t('Cover must be JPG or PNG, max 5 MB.', 'រូបក្របត្រូវជា JPG ឬ PNG មិនលើស 5 MB។')
    return
  }
  if (preview.value.startsWith('blob:')) URL.revokeObjectURL(preview.value)
  file.value = f
  preview.value = URL.createObjectURL(f)
}
onBeforeUnmount(() => preview.value.startsWith('blob:') && URL.revokeObjectURL(preview.value))

async function saveDigital(another) {
  if (!form.title.trim()) return (error.value = t('Title is required.', 'ត្រូវបំពេញចំណងជើង។'))
  if (!pdf.value) return (error.value = t('Choose a PDF file.', 'សូមជ្រើសរើស file PDF។'))
  if (pdf.value.size > 50 * 1024 * 1024) return (error.value = t('PDF must be 50 MB or less.', 'PDF មិនត្រូវលើស 50 MB។'))
  const fd = new FormData()
  fd.append('title', form.title.trim())
  fd.append('access_level', access.value)
  fd.append('file', pdf.value)
  if (file.value) fd.append('cover_image', file.value)

  busy.value = true
  try {
    await api.post('/staff/digital-books', fd)
    if (another) {
      Object.assign(form, blank())
      file.value = null
      pdf.value = null
      preview.value = ''
    }
    emit('saved', t('Digital book saved.', 'បានរក្សាទុកសៀវភៅឌីជីថល។'), another)
  } catch (e) {
    error.value = Object.values(e.errors || {})[0]?.[0] || e.message
  } finally {
    busy.value = false
  }
}

async function save(another) {
  error.value = ''
  if (digital.value) return saveDigital(another)
  if (!form.title.trim() || !form.author.trim()) return (error.value = t('Title and author are required.', 'ត្រូវបំពេញចំណងជើង និងអ្នកនិពន្ធ។'))
  if (!isbnOk.value) return (error.value = t('ISBN must be exactly 13 digits.', 'ISBN ត្រូវមាន ១៣ ខ្ទង់។'))
  if (!form.category_id) return (error.value = t('Please choose a category.', 'សូមជ្រើសរើសប្រភេទសៀវភៅ។'))
  if (!(form.total_copies >= 1)) return (error.value = t('Copies must be at least 1.', 'ចំនួនក្បាលយ៉ាងតិច ១។'))

  const fd = new FormData()
  for (const [k, v] of Object.entries(form)) fd.append(k, typeof v === 'boolean' ? Number(v) : v)
  fd.set('isbn', digits.value)
  // Keep the books that are already out when the total changes.
  const out = props.book ? props.book.total_copies - props.book.available_copies : 0
  fd.append('available_copies', Math.max(0, form.total_copies - out))
  if (file.value) fd.append('cover_image', file.value)
  if (props.book) fd.append('_method', 'PUT')

  busy.value = true
  try {
    const res = await api.post(props.book ? `/staff/books/${props.book.id}` : '/staff/books', fd)
    if (another) {
      Object.assign(form, blank())
      file.value = null
      preview.value = ''
    }
    emit('saved', res.message, another)
  } catch (e) {
    error.value = Object.values(e.errors || {})[0]?.[0] || e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="bf" novalidate @submit.prevent="save(false)">
    <h2 class="full">{{ book ? t('Edit Book', 'កែសៀវភៅ') : t('Add Book', 'បន្ថែមសៀវភៅ') }}</h2>
    <p v-if="error" class="err full" role="alert">{{ error }}</p>

    <label v-if="!book" class="card full">{{ t('Book Type', 'ប្រភេទសៀវភៅ') }} *
      <select v-model="kind" @change="error = ''">
        <option value="physical">{{ t('Physical Book', 'សៀវភៅក្រដាស') }}</option>
        <option value="digital">{{ t('Digital Book (PDF)', 'សៀវភៅឌីជីថល (PDF)') }}</option>
      </select></label>

    <section v-if="digital" class="card info">
      <h3 class="full">{{ t('Digital Book Information', 'ព័ត៌មានសៀវភៅឌីជីថល') }}</h3>
      <label class="full">{{ t('Title', 'ចំណងជើង') }} *<input v-model="form.title" maxlength="255" placeholder="e.g. Clean Code" /></label>
      <label class="full">{{ t('Who can read', 'អ្នកណាអាចអាន') }} *
        <select v-model="access">
          <option value="members">{{ t('Members (login required)', 'សមាជិក (ត្រូវ Login)') }}</option>
          <option value="public">{{ t('Everyone', 'សាធារណៈ') }}</option>
        </select></label>
      <label class="full">{{ t('PDF file (max 50 MB)', 'File PDF (មិនលើស 50 MB)') }} *
        <input type="file" accept=".pdf,application/pdf" @change="pdf = $event.target.files[0] || pdf" /></label>
      <small v-if="pdf" class="full">✓ {{ pdf.name }}</small>
    </section>

    <section v-else class="card info">
      <h3 class="full">{{ t('Book Information', 'ព័ត៌មានសៀវភៅ') }}</h3>
      <label class="full">{{ t('Title', 'ចំណងជើង') }} *<input v-model="form.title" maxlength="255" placeholder="e.g. Clean Code" /></label>
      <label>{{ t('Author(s)', 'អ្នកនិពន្ធ') }} *<input v-model="form.author" maxlength="255" placeholder="Robert C. Martin" /></label>
      <label>{{ t('Publisher', 'គ្រឹះស្ថានបោះពុម្ព') }}<input v-model="form.publisher" maxlength="255" placeholder="Pearson" /></label>
      <label>ISBN *<input v-model="form.isbn" inputmode="numeric" maxlength="17" placeholder="978-0132350884" />
        <small>{{ digits.length }}/13</small></label>
      <label>{{ t('Category', 'ប្រភេទ') }} *
        <select v-model="form.category_id">
          <option value="" disabled>{{ t('Select category', 'ជ្រើសរើសប្រភេទ') }}</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select></label>
      <label>{{ t('Language', 'ភាសា') }}<select v-model="form.language"><option>English</option><option>Khmer</option><option>Other</option></select></label>
      <label>{{ t('Edition', 'លើកបោះពុម្ព') }}<input v-model="form.edition" maxlength="30" placeholder="1st" /></label>
      <label>{{ t('Year', 'ឆ្នាំ') }}<input v-model="form.published_year" type="number" min="1000" placeholder="2008" /></label>
      <label>{{ t('Pages', 'ចំនួនទំព័រ') }}<input v-model="form.pages" type="number" min="1" placeholder="464" /></label>
      <label>{{ t('Number of copies', 'ចំនួនក្បាល') }}<input v-model.number="form.total_copies" type="number" min="1" /></label>
      <label>{{ t('Shelf location', 'ទីតាំងធ្នើ') }}<input v-model="form.shelf_location" maxlength="100" placeholder="A-12" /></label>
      <label class="full">{{ t('Description', 'ការពិពណ៌នា') }}<textarea v-model="form.description" rows="4" maxlength="5000"></textarea></label>
    </section>

    <aside>
      <section class="card">
        <h3>{{ t('Book Cover', 'រូបក្រប') }}</h3>
        <img v-if="preview" :src="preview" alt="" />
        <label class="dark">{{ t('Upload Cover', 'ដាក់រូបក្រប') }}<input type="file" accept="image/jpeg,image/png" hidden @change="pick" /></label>
        <small>JPG / PNG · max 5 MB</small>
      </section>
      <section v-if="!digital" class="card">
        <h3>Barcode 13 *</h3>
        <svg v-show="bars.length" ref="barcode" viewBox="0 0 95 40" width="190" height="80" role="img" :aria-label="digits">
          <rect v-for="x in bars" :key="x" :x="x" y="0" width="1" height="40" fill="#000" />
        </svg>
        <small v-if="isbnOk && !checkOk">{{ t('Check digit is wrong, so no barcode.', 'លេខផ្ទៀងផ្ទាត់ខ្ទង់ចុងមិនត្រូវ ទើបគ្មាន barcode។') }}</small>
        <small v-else>{{ isbnOk ? digits : t('Enter a 13-digit ISBN', 'បញ្ចូល ISBN ១៣ ខ្ទង់') }}</small>
        <button type="button" class="dark" :disabled="!bars.length" @click="printLabel">{{ t('Print Label', 'បោះពុម្ពស្លាក') }}</button>
      </section>
      <label v-if="!digital" class="card switch"><span>{{ t('Available for borrowing', 'អនុញ្ញាតឱ្យខ្ចី') }}</span><input v-model="form.is_borrowable" type="checkbox" /></label>
    </aside>

    <div class="actions full">
      <button type="button" @click="emit('cancel')">{{ t('Cancel', 'បោះបង់') }}</button>
      <button v-if="!book" type="button" :disabled="busy" @click="save(true)">{{ t('Save & Add Another', 'រក្សាទុក និងបន្ថែមទៀត') }}</button>
      <button type="submit" class="dark" :disabled="busy">✓ {{ t('Save Book', 'រក្សាទុក') }}</button>
    </div>
  </form>
</template>

<style scoped>
.bf { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 16px; color: #15263f; }
.full { grid-column: 1 / -1; }
.card { background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; padding: 16px; }
.info { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-content: start; }
aside { display: flex; flex-direction: column; gap: 12px; }
aside .card { display: flex; flex-direction: column; gap: 8px; align-items: center; text-align: center; }
aside .switch { flex-direction: row; justify-content: space-between; text-align: left; }
aside img { max-width: 120px; }
label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
input, select, textarea { padding: 10px 12px; border: 1px solid #d5dbe5; border-radius: 6px; font: inherit; background: #fff; color: inherit; width: 100%; box-sizing: border-box; }
.switch input { width: 22px; height: 22px; }
button, .dark { padding: 10px 18px; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: #15263f; cursor: pointer; font: inherit; text-align: center; }
.dark { background: #15263f; color: #fff; align-self: stretch; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.actions { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
.actions .dark { align-self: auto; }
.err { padding: 12px; border-radius: 8px; background: #fee2e2; color: #b91c1c; }
@media (max-width: 800px) { .bf, .info { grid-template-columns: 1fr; } }
</style>
