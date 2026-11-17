# CLU26-LMS-IT17 Frontend: Setup និង Change Log

គម្រោង: Chenla University Library Management System (Vue 3 + Vite)
ថ្ងៃកែ: 17/11/2026

---

## 1. របៀបដំណើរការ (Setup)

1. បើក terminal ក្នុង folder `CLU26-LMS-IT17-frontend` រួច install `vue-router`:
   ```bash
   npm install vue-router
   ```
2. ចម្លង folder `src` ពី zip ទៅជំនួស `src` ក្នុងគម្រោង (Replace files)
3. Run:
   ```bash
   npm run dev
   ```
4. បើក `http://localhost:5173`

បើ browser នៅបង្ហាញ error ចាស់ (cache):
```bash
npm run dev -- --force
```

---

## 2. បានកែអ្វីខ្លះ (Change Log)

| # | បញ្ហា / សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រទទេ: `Failed to resolve import ./components/HelloWorld.vue` | កែ `App.vue` ឱ្យប្រើ `Navbar` និង `Footer` ជំនួស template លំនាំដើមរបស់ Vite |
| 2 | Error: រក `seal-inner.svg` មិនឃើញ | លុប `seal-inner.svg` ចេញពី `Navbar.vue` (រក្សាតែ `clu-logo.png`) |
| 3 | ទំព័រមិនពេញអេក្រង់ ពណ៌ខ្មៅ | ជំនួស `style.css` លំនាំដើមរបស់ Vite ដោយ CSS ថ្មី (ផ្ទៃស ពេញទទឹង) |
| 4 | Navbar តំណមិនអាចចុចទៅទំព័រផ្សេងបាន | បន្ថែម `vue-router` ហើយប្ដូរ `<a href>` ទៅជា `<router-link>` |
| 5 | Categories ជាន់ប៊ូតុង | កែ padding, gap និងប្ដូរ breakpoint ពី 1200px ទៅ 1280px |
| 6 | Menu នៅកណ្ដាល | ប្ដូរ `.navbar__inner` ទៅជា grid 3 ផ្នែក (Logo / Menu / ប៊ូតុង) |
| 7 | Navbar ជាប់ខាងលើ (Sticky) | `position: sticky; top: 0; z-index: 100` |
| 8 | លាក់ scrollbar | `scrollbar-width: none` និង `::-webkit-scrollbar { display: none }` ក្នុង `style.css` |
| 9 | Dropdown ក្រោម Books | Books ▾ មាន **Physical Books** និង **Digital Books** |

---

## 3. ធ្វើពីកន្លែងណាទៅកន្លែងណា (Before → After)

### ឯកសារដែលកែ

| ឯកសារ | មុន | ក្រោយ |
|---|---|---|
| `src/main.js` | mount app ធម្មតា | បន្ថែម `import router` និង `.use(router)` |
| `src/App.vue` | `<Navbar/>` + `<h1>` + `<Footer/>` | `<Navbar/>` + `<router-view/>` + `<Footer/>` (layout ពេញអេក្រង់) |
| `src/style.css` | CSS លំនាំដើមរបស់ Vite (`#app` 1126px, ពណ៌ខ្មៅ, នៅកណ្ដាល) | CSS ថ្មី: ពេញអេក្រង់, ផ្ទៃស, font Kantumruy Pro, លាក់ scrollbar, class `.page` |
| `src/components/Navbar.vue` | `<a href>`, `seal-inner.svg`, menu ទល់ឆ្វេង, មិន sticky | `<router-link>`, គ្មាន `seal-inner.svg`, menu កណ្ដាល, sticky, dropdown Books |
| `src/components/Footer.vue` | តំណរហ័ស `href="#"` | តំណរហ័សប្រើ `<router-link>` |

### ឯកសារថ្មី

| ឯកសារ | តួនាទី |
|---|---|
| `src/router/index.js` | កំណត់ route ទាំងអស់ + scroll behavior + title ទំព័រ |
| `src/views/HomePage.vue` | ទំព័រដើម (មានផ្នែក `#categories`) |
| `src/views/PhysicalBooksPage.vue` | ទំព័រ Physical Books |
| `src/views/DigitalBooksPage.vue` | ទំព័រ Digital Books |
| `src/views/AboutPage.vue` | ទំព័រ About |
| `src/views/ContactPage.vue` | ទំព័រ Contact Us |
| `src/views/LoginPage.vue` | ទំព័រចូលប្រព័ន្ធ |
| `src/views/RegisterPage.vue` | ទំព័រចុះឈ្មោះសមាជិក |
| `src/views/NotFoundPage.vue` | ទំព័រ 404 |

### ឯកសារដែលលែងប្រើ

| ឯកសារ | ចំណាំ |
|---|---|
| `src/views/BooksPage.vue` | ជំនួសដោយ `PhysicalBooksPage.vue` និង `DigitalBooksPage.vue` (លុបបាន) |
| `src/components/HelloWorld.vue` | គ្មានក្នុងគម្រោង ហើយមិនត្រូវការទៀតទេ |

---

## 4. Routes (តំណ → ទំព័រ)

| តំណ (URL) | ទំព័រ | Menu |
|---|---|---|
| `/` | `HomePage.vue` | Home |
| `/books` | redirect → `/physical-books` | Books |
| `/physical-books` | `PhysicalBooksPage.vue` | Books ▾ → Physical Books |
| `/digital-books` | `DigitalBooksPage.vue` | Books ▾ → Digital Books |
| `/#categories` | `HomePage.vue` scroll ទៅ Categories | Categories |
| `/about` | `AboutPage.vue` | About |
| `/contact` | `ContactPage.vue` | Contact Us |
| `/login` | `LoginPage.vue` | ប៊ូតុង ចូលប្រព័ន្ធ |
| `/register` | `RegisterPage.vue` | ប៊ូតុង ចុះឈ្មោះសមាជិក |
| ផ្សេងៗ | `NotFoundPage.vue` | (404) |

---

## 5. រចនាសម្ព័ន្ធ folder

```
src/
├── main.js
├── App.vue
├── style.css
├── assets/
│   ├── clu-logo.png
│   └── icons/
├── router/
│   └── index.js
├── components/
│   ├── Navbar.vue
│   └── Footer.vue
└── views/
    ├── HomePage.vue
    ├── PhysicalBooksPage.vue
    ├── DigitalBooksPage.vue
    ├── AboutPage.vue
    ├── ContactPage.vue
    ├── LoginPage.vue
    ├── RegisterPage.vue
    └── NotFoundPage.vue
```

---

## 6. ឥរិយាបថ Navbar

- **Desktop**: Logo ឆ្វេង, Menu កណ្ដាល, ភាសា + ប៊ូតុង ស្ដាំ
- **Sticky**: scroll ចុះក្រោម Navbar នៅជាប់ខាងលើ
- **Dropdown Books**: ដាក់ mouse លើ ឬចុច; ចុចកន្លែងផ្សេង ឬ `Esc` ដើម្បីបិទ
- **Tablet/Mobile (≤ 1280px)**: បង្ហាញប៊ូតុង ☰ ហើយ dropdown ពង្រីកក្នុង menu
- **Active menu**: ទំព័របច្ចុប្បន្នមានពណ៌ក្រហម និងបន្ទាត់ក្រោម

---

## 7. ចំណាំ

- ទំព័រក្នុង `views/` ដាក់តែចំណងជើងសិន ត្រូវបន្ថែម content ពិតក្រោយ
- តំណរហ័សក្នុង Footer: «ព្រឹត្តិការណ៍» → `/about`, «ច្បាប់ និងសេវាកម្ម» → `/contact` (បណ្ដោះអាសន្ន)
- ពេល deploy production ត្រូវកំណត់ server ឱ្យ redirect គ្រប់ path ទៅ `index.html` បើមិនដូច្នោះទេ refresh ទំព័រដូច `/about` នឹងចេញ 404
- ប៊ូតុងភាសា ខ្មែរ | EN ទើបបញ្ជូន event `language-change` ប៉ុណ្ណោះ មិនទាន់មាន i18n ពិតទេ