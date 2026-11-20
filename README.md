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



# CHANGELOG: Frontend (CLU26-LMS-IT17-frontend)

Stack: Vue 3 + Vite + vue-router
Repo: https://github.com/Cheng369khmer/CLU26-LMS-IT17-frontend
Figma: https://www.figma.com/design/Cj31XVZoeOzR8lH8seb6Pe/CLU-Library-Management-System

---

## 2026-11-18: Login / Register / User menu (ភ្ជាប់ Laravel API)

### អ្វីដែលបានធ្វើ

| # | សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រ Login តាម Figma | `LoginPage.vue`: state Default / Error ("Please Check Again") / Success ("Successfully logged in. Redirecting to Home…") |
| 2 | ទំព័រ Register តាម Figma | `RegisterPage.vue`: validation, password strength bar, អេក្រង់ "Account created" |
| 3 | ក្រោយ Login Navbar លាក់ ចូលប្រព័ន្ធ / ចុះឈ្មោះសមាជិក | បង្ហាញ ទង់ + កណ្ដឹង + avatar |
| 4 | Panel ពេលចុច avatar | `UserMenu.vue`: ឈ្មោះ, email, ប៊ូតុងគណនី, បញ្ជីមុខងារ, ចាកចេញពីប្រព័ន្ធ |
| 5 | ការពារទំព័រ | Route guard: ទំព័រ private ត្រូវ login, អ្នក login រួចមិនចូល `/login` `/register` |
| 6 | ភ្ជាប់ backend ពិត | `src/services/api.js` ហៅ Laravel API (`VITE_USE_MOCK=false`) |

### ឯកសារ

| ឯកសារ | ស្ថានភាព | តួនាទី |
|---|---|---|
| `src/services/api.js` | ថ្មី | ហៅ API (Laravel) ឬ mock mode |
| `src/stores/auth.js` | ថ្មី | state login: user, token, `login()`, `logout()` (រក្សាក្នុង sessionStorage ឬ localStorage បើ Remember me) |
| `src/components/AuthLayout.vue` | ថ្មី | Banner ខាងឆ្វេង + ផ្នែកខាងស្ដាំ ប្រើទាំង Login និង Register |
| `src/components/AuthField.vue` | ថ្មី | Input មាន state error / success និងប៊ូតុងភ្នែក |
| `src/components/UserMenu.vue` | ថ្មី | ទង់, កណ្ដឹង, avatar និង panel |
| `src/views/PlaceholderPage.vue` | ថ្មី | ទំព័រទទេសម្រាប់ Dashboard ។ល។ |
| `src/views/LoginPage.vue`, `RegisterPage.vue` | កែ | ជំនួស placeholder ចាស់ |
| `src/components/Navbar.vue` | កែ | ប្ដូរតាមស្ថានភាព login |
| `src/router/index.js` | កែ | route ថ្មី + guard |
| `src/App.vue` | កែ | លាក់ Navbar/Footer លើ Login/Register (`meta.hideChrome`) |
| `index.html` | កែ | បន្ថែម font Plus Jakarta Sans |
| `.env.example` | ថ្មី | `VITE_API_URL`, `VITE_USE_MOCK` |

### Routes ថ្មី

| URL | ទំព័រ | ត្រូវ login |
|---|---|---|
| `/login`, `/register` | LoginPage, RegisterPage (គ្មាន Navbar/Footer) | ទេ (guest only) |
| `/dashboard`, `/reservations`, `/my-reports`, `/my-books`, `/account` | PlaceholderPage | បាទ/ចាស |

### ការកំណត់ (`.env` ក្នុង root frontend)

```
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=false
```
- `VITE_USE_MOCK=true`: login/register ក្លែងក្នុង browser (សាកល្បង UI ដោយគ្មាន backend)
- `VITE_USE_MOCK=false`: ហៅ Laravel API ពិត
- ក្រោយកែ `.env` ត្រូវ `Ctrl+C` ហើយ `npm run dev` ម្ដងទៀត

### ការសម្រេចចិត្តរចនា
- Figma Register មិនមាន **Email** តែ Login ប្រើ Email ដូច្នេះបានបន្ថែមប្រអប់ Email ក្នុង Register
- Menu avatar: ជំនួស "បន្ថែមមិត្ត" ដោយ "សៀវភៅដែលបានខ្ចី" (កែបានក្នុង `UserMenu.vue` អារេ `items`)
- Avatar បង្ហាញអក្សរកាត់ឈ្មោះ បើ backend មិនផ្ញើ `avatar`
- ទង់ក្នុង Navbar ចុចដើម្បីប្ដូរភាសា ខ្មែរ / EN (បញ្ជូនតែ event `language-change` មិនទាន់មាន i18n)

### ការសាកល្បងដែលបានធ្វើរួច

| ការសាកល្បង | លទ្ធផល |
|---|---|
| `vite build` | Build ជោគជ័យ |
| Logic login / register / logout (mock mode) | 9 test ជាប់ទាំងអស់ |
| ទំព័រ `/login` ក្នុង browser | បង្ហាញត្រូវតាម Figma |

### ត្រូវសាកល្បងបន្ត (ជាមួយ backend ពិត)
- [ ] Login `admin@clu.edu.kh` / `admin12345` ឃើញ avatar ក្នុង Navbar
- [ ] Logout ត្រឡប់មកប៊ូតុង ចូលប្រព័ន្ធ / ចុះឈ្មោះសមាជិក
- [ ] Register គណនីថ្មី ហើយ `student_id` និង `phone` ត្រូវរក្សាក្នុង database
- [ ] Login ពាក្យសម្ងាត់ខុស ឃើញ "Please Check Again"

### មិនទាន់ធ្វើ (TODO)
- [ ] Forgot password (ប៊ូតុងមានតែមិនទាន់មានមុខងារ)
- [ ] ទំព័រ Dashboard, ការកក់, របាយការណ៍, សៀវភៅដែលបានខ្ចី, គណនី
- [ ] ទំព័រ Books (Physical / Digital) ទាញទិន្នន័យពី API
- [ ] ប្រព័ន្ធ i18n ពិត (ខ្មែរ / EN)
- [ ] ទាញ user ម្ដងទៀតពី `/api/me` ពេល refresh (ឥឡូវប្រើទិន្នន័យក្នុង storage)
- [ ] ដោះស្រាយ token ផុតកំណត់ (401) ឱ្យ logout ស្វ័យប្រវត្តិ

---

## 2026-11-17: Layout, Router, Navbar

| # | បញ្ហា / សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រទទេ `Failed to resolve import ./components/HelloWorld.vue` | កែ `App.vue` ឱ្យប្រើ `Navbar` និង `Footer` |
| 2 | Error រក `seal-inner.svg` មិនឃើញ | លុបចេញពី `Navbar.vue` (ប្រើតែ `clu-logo.png`) |
| 3 | ទំព័រមិនពេញអេក្រង់ ពណ៌ខ្មៅ | ជំនួស `style.css` លំនាំដើមរបស់ Vite |
| 4 | Navbar ចុចតំណមិនបាន | បន្ថែម `vue-router`, ប្ដូរ `<a href>` ទៅ `<router-link>` |
| 5 | Categories ជាន់ប៊ូតុង | កែ padding, gap, breakpoint 1280px |
| 6 | Menu នៅកណ្ដាល | `.navbar__inner` ជា grid 3 ផ្នែក |
| 7 | Navbar ជាប់ខាងលើ | `position: sticky; top: 0` |
| 8 | លាក់ scrollbar | `scrollbar-width: none` និង `::-webkit-scrollbar { display: none }` |
| 9 | Dropdown ក្រោម Books | Books ▾ មាន Physical Books និង Digital Books |

### Routes (មុន Login)

| URL | ទំព័រ |
|---|---|
| `/` | HomePage (មានផ្នែក `#categories`) |
| `/books` | redirect → `/physical-books` |
| `/physical-books`, `/digital-books` | PhysicalBooksPage, DigitalBooksPage |
| `/about`, `/contact` | AboutPage, ContactPage |
| ផ្សេងៗ | NotFoundPage (404) |

### GitHub
- បង្កើត repo ដាច់ពី backend: `CLU26-LMS-IT17-frontend`
- `node_modules/` ត្រូវបាន `.gitignore` បាំង
- Push: `git add .` → `git commit -m "..."` → `git push`

---

## រចនាសម្ព័ន្ធ folder បច្ចុប្បន្ន

```
src/
├── main.js
├── App.vue
├── style.css
├── assets/            (clu-logo.png, icons/)
├── router/index.js
├── services/api.js
├── stores/auth.js
├── components/        (Navbar, Footer, UserMenu, AuthLayout, AuthField)
└── views/             (Home, PhysicalBooks, DigitalBooks, About, Contact,
                        Login, Register, Placeholder, NotFound)
```

# CLU26-LMS-IT17 — Frontend (Vue 3 + Vite)

ផ្នែកមុខនៃប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យ សាកលវិទ្យាល័យចេនឡា។ ទំនាក់ទំនងជាមួយ Laravel API តាម `src/services/api.js`។

- **Dev URL:** `http://localhost:5173`
- **API URL:** `http://localhost:8000/api` (កំណត់ក្នុង `.env`)

| | |
|---|---|
| **អ្នកធ្វើ (Author)** | MR. SOKHOM THANGCHENG |
| **កាលបរិច្ឆេទធ្វើការ (Work Date)** | 18/Nov/26 |

---

## 1. បានកែអ្វីខ្លះ (Change Log)

| កាលបរិច្ឆេទ | ការផ្លាស់ប្តូរ |
|---|---|
| 2026-11-18 | បន្ថែមទំព័រ **Login** និង **Register** ជាមួយ `AuthLayout` និង `AuthField` |
| 2026-11-18 | បន្ថែម `UserMenu` (Dropdown រូបប្រូហ្វាល់) ក្នុង Navbar |
| 2026-11-18 | បន្ថែម `services/api.js` (Mock Mode + Real API Mode) និង `stores/auth` |
| 2026-11-18 | បន្ថែមទំព័រ **Service** (តាម Figma "Service Page – Desktop 1440") និងម៉ឺនុយ Service ក្នុង Navbar |
| 2026-11-18 | **🐞 ដោះស្រាយបញ្ហា "Register/Login ជោគជ័យ តែ Database ទទេ"** — មូលហេតុ៖ ប្រើ Mock Mode ដោយមិនដឹងខ្លួន (មើលផ្នែក 2) |
| 2026-11-18 | បង្កើត `.env` ពិត (ពីមុនមានតែ `.env.example` ដែល Vite មិនអាន) |
| 2026-11-18 | ប្តូរលំនាំដើម `.env.example` ទៅ `VITE_USE_MOCK=false` |

## 2. ធ្វើពីកន្លែងណាទៅកន្លែងណា (Before → After)

| ប្រធានបទ | Before (មុន) | After (ក្រោយ) |
|---|---|---|
| ឯកសារ `.env` | មិនមាន (មានតែ `.env.example`) | មាន `.env` ពិត |
| `VITE_USE_MOCK` ក្នុង `.env.example` | `true` | `false` |
| លក្ខខណ្ឌក្នុង `api.js` | `USE_MOCK = VITE_USE_MOCK !== 'false'` → **Mock បើកជាលំនាំដើម** | `USE_MOCK = String(VITE_USE_MOCK).trim().toLowerCase() === 'true'` → **Mock បើកតែពេលសរសេរ `true`** |
| កន្លែងរក្សាទុក User | `localStorage` (`clu_mock_users`) | MySQL តាម Laravel (`users` + `students`) |
| Token | ក្លែង `mock-1789...` | Sanctum ពិត (`1\|abc...`) ក្នុង `personal_access_tokens` |
| លទ្ធផល | UI ជោគជ័យ តែ Database ទទេ | `users` មាន role_id=3, `last_login_at` ត្រូវបានកត់ |

**មូលហេតុដើម:** Vite អានតែ `.env` (មិនមែន `.env.example`) ហើយកូដចាស់ដាក់ Mock ជា Default ដូច្នេះ Register/Login រត់ក្នុង Browser ប៉ុណ្ណោះ មិនបានហៅ Laravel។

## 3. ឯកសារដែលកែ

| ឯកសារ | អ្វីដែលកែ |
|---|---|
| `src/services/api.js` | លក្ខខណ្ឌ `USE_MOCK` (បើកតែពេល `=== 'true'`) និងកែ comment |
| `.env.example` | `VITE_USE_MOCK=false` |
| `src/components/Navbar.vue` | ភ្ជាប់ `UserMenu` / ប៊ូតុង Login · បន្ថែមម៉ឺនុយ `Service` (`/service`) រវាង Categories និង About |
| `src/router/index.js` | បន្ថែម Route `/service` (`name: 'service'`) |
| `src/components/Footer.vue` | កែមាតិកា Footer |
| `src/App.vue` | ⚠️ មិនទាន់ដឹងខ្លឹមសារកែ (ស្ថានភាព `M`) |
| `index.html`, `README.md` | ធ្វើបច្ចុប្បន្នភាព |

## 4. ឯកសារថ្មី

| ឯកសារ | តួនាទី |
|---|---|
| `.env` | `VITE_API_URL=http://localhost:8000/api`, `VITE_USE_MOCK=false` (**កុំ Commit**) |
| `src/services/api.js` | `login()`, `register()`, `logout()`, `ApiError`, Mock Mode |
| `src/stores/auth.js` | `useAuth()`៖ state រួម (`user`, `isLoggedIn`, `isAdmin`, `initials`, `login`, `logout`, `register`) រក្សា `clu_user` និង `clu_token` ក្នុង `localStorage` (ពេលធីក Remember me) ឬ `sessionStorage` |
| `src/router/index.js` | Routes + Route Guard (`requiresAuth`, `guestOnly`) + ប្តូរ `document.title` |
| `src/components/AuthLayout.vue` | Layout ទំព័រ Login/Register |
| `src/components/AuthField.vue` | Input Field មាន Validation |
| `src/components/UserMenu.vue` | Dropdown ប្រូហ្វាល់ (ផ្ទាំងគ្រប់គ្រង, ការកក់, របាយការណ៍, សៀវភៅដែលបានខ្ចី, ចាកចេញ) |
| `src/views/LoginPage.vue`, `src/views/RegisterPage.vue` | ទំព័រ Login និង Register |
| `src/views/HomePage.vue`, `PhysicalBooksPage.vue`, `DigitalBooksPage.vue`, `AboutPage.vue`, `ContactPage.vue` | ទំព័រសាធារណៈ |
| `src/views/PlaceholderPage.vue` | ទំព័របណ្ដោះអាសន្នសម្រាប់ទំព័រដែលត្រូវ Login (ប្រើជាមួយ 5 routes) |
| `src/views/NotFoundPage.vue` | ទំព័រ 404 |
| `src/views/ServicePage.vue` | ទំព័រសេវាកម្ម៖ Hero + Breadcrumb, 6 Service Cards, How to borrow (4 ជំហាន), Opening hours, FAQ (Accordion), Help banner (ទិន្នន័យទាំងអស់នៅផ្នែកលើនៃ `<script setup>` ងាយកែ) |
| `README_SETUP.md` | ណែនាំដំឡើង |

## 5. ឯកសារដែលលែងប្រើ

| ធាតុ | ស្ថានភាព |
|---|---|
| Mock Mode (`VITE_USE_MOCK=true`, `clu_mock_users`, `DEMO_USERS`) | **សម្រាប់សាកល្បង UI ប៉ុណ្ណោះ** មិនប្រើជាមួយ Account ពិត |
| Demo accounts `student@gmail.com` / `admin@clu.edu.kh` (password ក្នុង Mock) | មិនដំណើរការពេលបិទ Mock (Admin ពិតប្រើ Password ក្នុង Database) |
| `.env.example` ជា "ឯកសារកំណត់" | គ្រាន់តែជាគំរូ ត្រូវចម្លងជា `.env` |

## 6. Routes (តំណ → ទំព័រ)

ប្រភព: `src/router/index.js`

**ទំព័រសាធារណៈ**

| Path | Name | View | Title |
|---|---|---|---|
| `/` | `home` | `HomePage.vue` | Home |
| `/books` | — | Redirect → `/physical-books` | — |
| `/physical-books` | `physical` | `PhysicalBooksPage.vue` | Physical Books |
| `/digital-books` | `digital` | `DigitalBooksPage.vue` | Digital Books |
| `/service` | `service` | `ServicePage.vue` | Service |
| `/about` | `about` | `AboutPage.vue` | About |
| `/contact` | `contact` | `ContactPage.vue` | Contact Us |
| `/#categories` | — | Anchor ក្នុង Home (`scrollBehavior` រំកិលរលូន) | — |

**ទំព័រភ្ញៀវ (`guestOnly`: បើ Login រួច → ត្រឡប់ទៅ `home`)**

| Path | Name | View | ចំណាំ |
|---|---|---|---|
| `/login` | `login` | `LoginPage.vue` | `hideChrome` (លាក់ Navbar/Footer); ជោគជ័យ → `route.query.redirect` ឬ `/` |
| `/register` | `register` | `RegisterPage.vue` | `hideChrome`; ជោគជ័យ → ប៊ូតុង "Go to sign in" |

**ទំព័រដែលត្រូវ Login (`requiresAuth`: បើមិនទាន់ Login → `/login?redirect=...`)** — ឥឡូវជា Placeholder (`PlaceholderPage.vue`)

| Path | Name | Title (UserMenu) |
|---|---|---|
| `/dashboard` | `dashboard` | ផ្ទាំងគ្រប់គ្រង |
| `/reservations` | `reservations` | ការកក់ |
| `/my-reports` | `my-reports` | របាយការណ៍ខ្ញុំ |
| `/my-books` | `my-books` | សៀវភៅដែលបានខ្ចី |
| `/account` | `account` | គណនីរបស់ខ្ញុំ |

**ផ្សេងៗ:** `/:pathMatch(.*)*` → `NotFoundPage.vue` (404)

**Route Guard:** `router.beforeEach` ពិនិត្យ `requiresAuth` និង `guestOnly` តាម `useAuth().isLoggedIn`។ **មិនទាន់មានការបែងចែកតាម Role** (Admin/Librarian/Student ចូលទំព័រដូចគ្នា)។ `router.afterEach` កំណត់ title ជា `"<Title> | Chenla University Library"`។

**API ដែល Frontend ហៅ (Mock Mode បិទ):**

| Function | Request |
|---|---|
| `login({email, password})` | `POST /api/login` → `{ token, user }` |
| `register(payload)` | `POST /api/register` |
| `logout(token)` | `POST /api/logout` (Bearer) |

## 7. រចនាសម្ព័ន្ធ Folder

```
CLU26-LMS-IT17-frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AuthField.vue        ← ថ្មី
│   │   ├── AuthLayout.vue       ← ថ្មី
│   │   ├── Footer.vue           ← កែ
│   │   ├── Navbar.vue           ← កែ
│   │   └── UserMenu.vue         ← ថ្មី
│   ├── router/
│   │   └── index.js             ← Routes + Guards
│   ├── services/
│   │   └── api.js               ← ថ្មី/កែ (USE_MOCK)
│   ├── stores/
│   │   └── auth.js              ← ថ្មី
│   ├── views/
│   │   ├── HomePage.vue
│   │   ├── PhysicalBooksPage.vue
│   │   ├── DigitalBooksPage.vue
│   │   ├── ServicePage.vue      ← ថ្មី
│   │   ├── AboutPage.vue
│   │   ├── ContactPage.vue
│   │   ├── LoginPage.vue        ← ថ្មី
│   │   ├── RegisterPage.vue     ← ថ្មី
│   │   ├── PlaceholderPage.vue  ← ថ្មី
│   │   └── NotFoundPage.vue
│   ├── App.vue
│   ├── main.js
│   └── style.css
├── .env                         ← ថ្មី (កុំ Commit)
├── .env.example                 ← កែ
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── README_SETUP.md
```

## 8. របៀបដំណើរការ (Setup)

```powershell
cd CLU26-LMS-IT17-frontend
npm install
Copy-Item .env.example .env     # ត្រូវតែធ្វើ! Vite មិនអាន .env.example
npm run dev                     # http://localhost:5173
```

`.env`:

```dotenv
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=false
```

ត្រូវដំណើរការ Backend ក្នុងពេលតែមួយ: `php artisan serve` (port 8000)។

## 9. របៀបបញ្ជាក់ថាភ្ជាប់ Database ពិត

1. F12 → **Network** → Register → ត្រូវឃើញ `POST localhost:8000/api/register` (Status **201**)
2. phpMyAdmin → `users`: ត្រូវមាន Account ថ្មី `role_id = 3`
3. `students` មានជួរ `user_id` ត្រូវគ្នា · `personal_access_tokens` មាន Token ក្រោយ Login
4. Token ពិតមិនចាប់ផ្តើមដោយ `mock-`

## 10. ចំណាំ

- **ក្រោយកែ `.env` ត្រូវ Restart `npm run dev` ជានិច្ច** (Vite អានតែពេលចាប់ផ្តើម)។
- បន្ទាប់ពីបិទ Mock ត្រូវលុប Local Storage ក្នុង Chrome (F12 → Application → Local Storage → Clear) ដើម្បីកុំឱ្យ Token ក្លែងចាស់នៅសល់។
- Backend ត្រឡប់ `role` ជា `student | librarian | admin` តែ comment ក្នុង `api.js` និយាយ `library`។ ឥឡូវ Router មិនពិនិត្យ Role ទេ ហើយ `auth.js` ពិនិត្យតែ `isAdmin` (`role === 'admin'`) ដូច្នេះមិនទាន់មានបញ្ហា។ ពេលបន្ថែម Route Guard តាម Role ត្រូវប្រើ `librarian` ឱ្យត្រូវនឹង Backend។
- Token/User រក្សាក្នុង `localStorage` (Remember me) ឬ `sessionStorage` (គ្មាន Remember me) ក្រោមឈ្មោះ `clu_token` និង `clu_user` ដូច្នេះពេលសម្អាត Mock ត្រូវលុបទាំង Local Storage និង Session Storage។
- បើឃើញ "Cannot reach the server" → Backend មិនរត់ ឬ **CORS** មិនអនុញ្ញាត `http://localhost:5173`។
- **ទំព័រ Service**៖ អត្ថបទ/ម៉ោងបើក/FAQ ក្នុង `ServicePage.vue` ធ្វើតាមរូបភាព Figma (គុណភាពទាបអានមិនច្បាស់ទាំងស្រុង) ហើយចម្លើយ FAQ ត្រូវនឹងតម្លៃលំនាំដើមក្នុងតារាង `settings` (14 ថ្ងៃ, បន្តកាលកំណត់ 2 ដង × 7 ថ្ងៃ, ពិន័យ 2,000 KHR/ថ្ងៃ)។ ត្រូវផ្ទៀងផ្ទាត់ម៉ោងបើក និងអត្ថបទជាមួយ Figma មុនដាក់ប្រើ។ ប៊ូតុង "Learn more" ភ្ជាប់ទៅ `/physical-books`, `/digital-books`, `/reservations`, `/contact` ជាបណ្ដោះអាសន្ន។
- កុំ Commit `.env` (ត្រូវមានក្នុង `.gitignore`)។
- ⚠️ ខ្លឹមសារកែក្នុង `App.vue`, `Navbar.vue`, `Footer.vue` ត្រូវបានកត់តាមស្ថានភាព `M` ក្នុង VS Code ប៉ុណ្ណោះ សូមបំពេញព័ត៌មានលម្អិតបើចាំបាច់។

---

<<<<<<< Updated upstream
_ធ្វើដោយ **MR. SOKHOM THANGCHENG** · 18/Nov/26_
=======

_ធ្វើដោយ **MR. SOKHOM THANGCHENG** · 18/Nov/26_

# កំណត់ត្រាការកែប្រែ (Update Notes Day update៖ 2026-11-20) — CLU LMS Frontend


## មាតិកា

1. [Navbar និងប្រព័ន្ធប្តូរភាសា](#១-navbar-និងប្រព័ន្ធប្តូរភាសា)
2. [ទំព័រដើម (HomePage.vue)](#២-ទំព័រដើម-homepagevue)
3. [ទំព័រសេវាកម្ម (ServicePage.vue)](#៣-ទំព័រសេវាកម្ម-servicepagevue)
4. [CSS កណ្តាល (`src/style.css`) និង Responsive](#៤-css-កណ្តាល-srcstylecss-និង-responsive)
5. [តួនាទី សិទ្ធិប្រើប្រាស់ និងតក្កវិជ្ជាប្រព័ន្ធ (Roles & Logic)](#៥-តួនាទី-សិទ្ធិប្រើប្រាស់-និងតក្កវិជ្ជាប្រព័ន្ធ-roles--logic)
6. [Git Workflow និងសមាសភាពក្រុម](#៦-git-workflow-និងសមាសភាពក្រុម)

---

## ១. Navbar និងប្រព័ន្ធប្តូរភាសា

ឯកសារពាក់ព័ន្ធ៖ `Navbar.vue`, `i18n`, `en.json`, `km.json`

- បង្ហាញតែរូបសញ្ញា Logo របស់សាកលវិទ្យាល័យ ចេនឡា (`clu-logo.png`) ជាមួយឈ្មោះសាកលវិទ្យាល័យ ដោយដកប្រអប់ស៊ុមជុំវិញចេញ។
- ប្តូរប៊ូតុងទង់ជាតិ ២ ដាក់ទន្ទឹមគ្នា ទៅជា **Language Dropdown** (`ខ្មែរ / EN`)
  - បង្ហាញទង់ជាតិបច្ចុប្បន្នដោយគ្មានស៊ុមរំខាន
  - លោតបញ្ជីជ្រើសរើសភាសានៅពេលចុច
- សម្អាត Key ស្ទួន (`Duplicate object key`) និងបញ្ចូលពាក្យបកប្រែពេញលេញក្នុង `en.json` និង `km.json` សម្រាប់គ្រប់ទំព័រទាំងអស់។

## ២. ទំព័រដើម (HomePage.vue)

ឯកសារពាក់ព័ន្ធ៖ `HomePage.vue`, `en.json`, `km.json`

- រចនាផ្ទាំង **Hero** លាតពេញអេក្រង់ (Full Screen) តាមគំរូ Figma និង iQuiz Style ដោយមានរូបរាងធរណីមាត្រលម្អផ្ទៃខាងក្រោយ (Decorative Shapes)។
- បន្ថែមចលនារត់សរសេរអក្សរ (**Typewriter Effect**) លើចំណងជើងធំ ដែលដំណើរការដោយស្វ័យប្រវត្តិទាំងភាសា **ខ្មែរ និង អង់គ្លេស**។
- បន្ថែមគំនូរ **3D Stacked & Jumping Books** (សៀវភៅ 3D តម្រៀបត្រួតលើគ្នា ៣ ជាន់ និងសៀវភៅឈរ ២ ក្បាលនៅពីលើមានចលនាលោតអណ្តែត)។
- ពង្រីកប្រអប់ស្វែងរកសៀវភៅឱ្យវែងទូលាយ ភ្ជាប់ជាមួយជម្រើសប្រភេទសៀវភៅ (`Category Dropdown`) និងដកបន្ទាត់គូសពីក្រោមចេញពីប៊ូតុងសកម្មភាព។
- តភ្ជាប់ផ្នែកស្ថិតិ (Stats), ប្រភេទសៀវភៅ (`#categories`) និងបញ្ជីសៀវភៅថ្មីៗ ឱ្យទាញទិន្នន័យ Dynamic ពី Backend API (`/public/home-data`)។

## ៣. ទំព័រសេវាកម្ម (ServicePage.vue)

ឯកសារពាក់ព័ន្ធ៖ `ServicePage.vue`, `en.json`, `km.json`

- រៀបចំ Hero Banner ពណ៌ខៀវចាស់ កាតសេវាកម្ម ជំហាននៃការខ្ចីសៀវភៅ ម៉ោងធ្វើការ និងសំណួរ-ចម្លើយ (FAQ) តាមគំរូ Figma។
- លុបទិន្នន័យក្លែងក្លាយចេញ ដើម្បីរង់ចាំទាញទិន្នន័យពិតពី Database (`/public/library-info`) នៅពេល Admin ឬ Librarian បញ្ចូល និងធ្វើបច្ចុប្បន្នភាព។

## ៤. CSS កណ្តាល (`src/style.css`) និង Responsive

ឯកសារពាក់ព័ន្ធ៖ `src/style.css`, `App.vue`, `Navbar.vue`, `HomePage.vue`, `ServicePage.vue`

- ដក `<style>` ចេញពី Component នីមួយៗ ហើយប្រមូលផ្តុំ CSS ទាំងអស់មកទុកក្នុង `src/style.css` តែមួយកន្លែង។
- រៀបចំ **Responsive Design** សម្រាប់គ្រប់ទំហំអេក្រង់ (`1200px`, `992px`, `640px`, `380px`) ឱ្យដំណើរការបានស្អាតទាំងលើ Desktop, Laptop, Tablet និងទូរស័ព្ទដៃ។

_ធ្វើដោយ **MR. SOKHOM THANGCHENG** · 20/Nov/26_

## 11. Git Push to Branch (19.11.2026)

```powershell
git checkout main
git pull origin main

# បង្កើត develop
git checkout -b develop
git push -u origin develop

# បង្កើត Branch សម្រាប់ Portal ទាំង ៣
git checkout -b feature/student-portal
git push -u origin feature/student-portal

git checkout develop
git checkout -b feature/librarian-portal
git push -u origin feature/librarian-portal

git checkout develop
git checkout -b feature/admin-portal
git push -u origin feature/admin-portal

## 12 ជំហាន Push ចូល develop

# 1. រក្សាទុកការកែប្រែជាបណ្តោះអាសន្ន (-u ដើម្បីបូកទាំង src/i18n/ ដែលជា Untracked)
git stash -u

# 2. ប្តូរទៅ develop ហើយទាញកូដថ្មី
git checkout develop
git pull origin develop

# 3. បញ្ចូលកូដពី main (ដែល develop យឹត ៤ Commit)
git fetch origin
git merge origin/main

# 4. យកការកែប្រែរបស់អ្នកមកវិញ
git stash pop

# 5. ពិនិត្យ រួច Commit
git status
git add .
git commit -m "feat(frontend): redesign navbar, home & service pages, add i18n and central CSS"

# 6. Push
git push origin develop
>>>>>>> Stashed changes
