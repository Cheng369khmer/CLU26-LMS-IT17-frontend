# CLU26-LMS-IT17 Frontend: Setup និង Change Log

គម្រោង: Chenla University Library Management System (Vue 3 + Vite)
ថ្ងៃកែ: 17/11/2026 (update: Login / Register / User menu)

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
| `/login` | `LoginPage.vue` (ពេញអេក្រង់ គ្មាន Navbar/Footer) | ប៊ូតុង ចូលប្រព័ន្ធ |
| `/register` | `RegisterPage.vue` (ពេញអេក្រង់ គ្មាន Navbar/Footer) | ប៊ូតុង ចុះឈ្មោះសមាជិក |
| `/dashboard`, `/reservations`, `/my-reports`, `/my-books`, `/account` | `PlaceholderPage.vue` (ត្រូវ login ជាមុន) | User menu |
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


---

## 8. Update: Login / Register / User menu (តាម Figma)

Figma: https://www.figma.com/design/Cj31XVZoeOzR8lH8seb6Pe/CLU-Library-Management-System

### បានធ្វើអ្វីខ្លះ

| # | សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រ Login តាម Figma | `LoginPage.vue`: មាន state Default / Error ("Please Check Again") / Success ("Successfully logged in. Redirecting to Home…") |
| 2 | ទំព័រ Register តាម Figma | `RegisterPage.vue`: validation + password strength bar + អេក្រង់ "Account created" |
| 3 | ពេល Login រួច Navbar លែងបង្ហាញ ចូលប្រព័ន្ធ / ចុះឈ្មោះសមាជិក | បង្ហាញ ទង់ + កណ្ដឹង + រូបភាព (avatar) ជំនួស |
| 4 | Menu ពេលចុច avatar | `UserMenu.vue`: ឈ្មោះ, email, ប៊ូតុងគណនី, បញ្ជីមុខងារ, ចាកចេញពីប្រព័ន្ធ |
| 5 | ការពារទំព័រ | Route guard: ទំព័រ private ត្រូវ login, ហើយអ្នក login រួចមិនចូល `/login` `/register` បាន |

### ឯកសារថ្មី / កែ

| ឯកសារ | ស្ថានភាព | តួនាទី |
|---|---|---|
| `src/services/api.js` | ថ្មី | ហៅ API (Laravel) ឬ mock |
| `src/stores/auth.js` | ថ្មី | state login: user, token, login(), logout() |
| `src/components/AuthLayout.vue` | ថ្មី | Banner ខាងឆ្វេង + ផ្នែកខាងស្ដាំ (ប្រើទាំង Login និង Register) |
| `src/components/AuthField.vue` | ថ្មី | Input មានស្ថានភាព error / success / ភ្នែកបង្ហាញពាក្យសម្ងាត់ |
| `src/components/UserMenu.vue` | ថ្មី | ទង់, កណ្ដឹង, avatar និង panel |
| `src/views/PlaceholderPage.vue` | ថ្មី | ទំព័រទទេសម្រាប់ Dashboard ។ល។ |
| `src/views/LoginPage.vue`, `RegisterPage.vue` | កែ | ជំនួស placeholder ចាស់ |
| `src/components/Navbar.vue` | កែ | ប្ដូរតាមស្ថានភាព login |
| `src/router/index.js` | កែ | route ថ្មី + guard |
| `src/App.vue` | កែ | លាក់ Navbar/Footer លើ Login/Register |
| `index.html` | កែ | បន្ថែម font Plus Jakarta Sans |
| `.env.example` | ថ្មី | `VITE_API_URL`, `VITE_USE_MOCK` |

### របៀបសាកល្បង (Mock mode ដំណើរការភ្លាម ដោយមិនទាមទារ backend)

ចម្លង `.env.example` ទៅ `.env` (ក្នុង root frontend) រួច restart `npm run dev`។

| គណនីសាកល្បង | Email | Password |
|---|---|---|
| Student | `student@gmail.com` | `12345678` |
| Admin | `admin@clu.edu.kh` | `admin12345` |

អ្នកក៏អាច Register គណនីថ្មី រួច Login ជាមួយវាបានដែរ (រក្សាទុកក្នុង browser ប៉ុណ្ណោះ)។

### ភ្ជាប់ជាមួយ Laravel ពិត

1. ក្នុង `.env` frontend ដាក់ `VITE_USE_MOCK=false`
2. Backend ត្រូវមាន route (ក្នុង `routes/api.php`):
   - `POST /api/login` ទទួល `{ email, password }` ឆ្លើយ `{ token, user: { name, email, role, avatar } }`
   - `POST /api/register` ទទួល `{ name, email, student_id, phone, password, password_confirmation }`
   - `POST /api/logout` (ត្រូវការ `Authorization: Bearer <token>`)
3. តារាង `users` ត្រូវមាន column `student_id`, `phone`, `role` (បន្ថែមតាម migration)
4. បើឈ្មោះ route ខុស កែតែក្នុង `src/services/api.js`

### ចំណាំ

- Figma Register មិនមានប្រអប់ **Email** ប៉ុន្តែ Login ប្រើ Email ដូច្នេះខ្ញុំបានបន្ថែម Email ក្នុង Register (លុបបាន ប្រសិនបើមិនចង់បាន)
- Menu ក្នុង avatar៖ ខ្ញុំជំនួស "បន្ថែមមិត្ត" ដោយ "សៀវភៅដែលបានខ្ចី" ព្រោះសមស្របនឹងបណ្ណាល័យ។ កែបញ្ជីបានក្នុង `UserMenu.vue` (អារេ `items`)
- Avatar ប្រើអក្សរកាត់ឈ្មោះ បើ user គ្មានរូប (`user.avatar`)
- Mock mode រក្សាពាក្យសម្ងាត់ក្នុង browser សម្រាប់សាកល្បងប៉ុណ្ណោះ កុំប្រើជាមួយគណនីពិត
- Forgot password ទើបជាប៊ូតុង មិនទាន់មានមុខងារ
