# CLU26-LMS-IT17 — Frontend (Vue 3 + Vite)

ផ្នែកមុខនៃប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យ សាកលវិទ្យាល័យចេនឡា (Chenla University Library Management System)។ ទំនាក់ទំនងជាមួយ Laravel API តាម `src/services/api.js`។

- **Stack:** Vue 3 + Vite + vue-router
- **Dev URL:** `http://localhost:5173`
- **API URL:** `http://localhost:8000/api` (កំណត់ក្នុង `.env`)
- **Repo:** https://github.com/Cheng369khmer/CLU26-LMS-IT17-frontend
- **Figma:** https://www.figma.com/design/Cj31XVZoeOzR8lH8seb6Pe/CLU-Library-Management-System

| | |
|---|---|
| **អ្នកធ្វើ (Author)** | MR. SOKHOM THANGCHENG |
| **កាលបរិច្ឆេទធ្វើបច្ចុប្បន្នភាពចុងក្រោយ** | 20/Nov/26 |

## មាតិកា

1. [របៀបដំណើរការ (Setup)](#1-របៀបដំណើរការ-setup)
2. [កំណត់ត្រាការកែប្រែ (Change Log)](#2-កំណត់ត្រាការកែប្រែ-change-log)
3. [Routes](#3-routes-តំណ--ទំព័រ)
4. [រចនាសម្ព័ន្ធ Folder](#4-រចនាសម្ព័ន្ធ-folder)
5. [ឥរិយាបថ Navbar](#5-ឥរិយាបថ-navbar)
6. [របៀបបញ្ជាក់ថាភ្ជាប់ Database ពិត](#6-របៀបបញ្ជាក់ថាភ្ជាប់-database-ពិត)
7. [Git Workflow: Push ចូល develop](#7-git-workflow-push-ចូល-develop)
8. [TODO](#8-todo)
9. [ចំណាំ](#9-ចំណាំ)

---

## 1. របៀបដំណើរការ (Setup)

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

- ត្រូវដំណើរការ Backend ក្នុងពេលតែមួយ៖ `php artisan serve` (port 8000)
- `VITE_USE_MOCK=true` សម្រាប់សាកល្បង UI ដោយគ្មាន Backend; `false` ហៅ Laravel API ពិត
- ក្រោយកែ `.env` ត្រូវ `Ctrl+C` ហើយ `npm run dev` ម្តងទៀតជានិច្ច
- បើ Browser បង្ហាញ Error ចាស់ (Cache)៖ `npm run dev -- --force`

---

## 2. កំណត់ត្រាការកែប្រែ (Change Log)

### 2026-11-20: Navbar, i18n, HomePage, ServicePage, CSS កណ្តាល

**Navbar និងប្រព័ន្ធប្តូរភាសា** (`Navbar.vue`, `src/i18n`)

- បង្ហាញតែ Logo សាកលវិទ្យាល័យ (`clu-logo.png`) ជាមួយឈ្មោះ ដោយដកប្រអប់ស៊ុមចេញ
- ប្តូរប៊ូតុងទង់ជាតិ ២ ទៅជា **Language Dropdown** (`ខ្មែរ / EN`) បង្ហាញទង់បច្ចុប្បន្ន គ្មានស៊ុម ហើយលោតបញ្ជីភាសាពេលចុច
- សម្អាត Key ស្ទួន (`Duplicate object key`) និងបញ្ចូលការបកប្រែពេញលេញក្នុង `en.json` និង `km.json`

**ទំព័រដើម** (`HomePage.vue`)

- ផ្ទាំង **Hero** លាតពេញអេក្រង់ តាមគំរូ Figma និង iQuiz Style មានរូបរាងធរណីមាត្រលម្អ
- **Typewriter Effect** លើចំណងជើងធំ ដំណើរការទាំងភាសាខ្មែរ និងអង់គ្លេស
- គំនូរ **3D Stacked & Jumping Books** (សៀវភៅតម្រៀប ៣ ជាន់ និងសៀវភៅឈរ ២ ក្បាលលោតអណ្តែត)
- ប្រអប់ស្វែងរកវែងទូលាយ ភ្ជាប់ `Category Dropdown` និងដកបន្ទាត់គូសពីក្រោមប៊ូតុងសកម្មភាព
- ផ្នែក Stats, Categories (`#categories`) និងសៀវភៅថ្មីៗ ទាញទិន្នន័យ Dynamic ពី `/public/home-data`

**ទំព័រសេវាកម្ម** (`ServicePage.vue`)

- Hero Banner ពណ៌ខៀវចាស់, កាតសេវាកម្ម ៦ ជំហាននៃការខ្ចីសៀវភៅ, ម៉ោងធ្វើការ និង FAQ តាមគំរូ Figma
- លុបទិន្នន័យក្លែងក្លាយចេញ រង់ចាំទាញទិន្នន័យពិតពី `/public/library-info` (Admin/Librarian ជាអ្នកបញ្ចូល)

**CSS កណ្តាល និង Responsive** (`src/style.css`)

- ដក `<style>` ចេញពី `Navbar.vue`, `HomePage.vue`, `ServicePage.vue` ហើយប្រមូលមកទុកក្នុង `src/style.css` តែមួយកន្លែង
- Responsive សម្រាប់គ្រប់អេក្រង់៖

| Breakpoint | ឧបករណ៍ |
|---|---|
| `1200px` | Desktop / Laptop |
| `992px` | Laptop តូច / Tablet ផ្ដេក |
| `640px` | Tablet / ទូរស័ព្ទដៃ |
| `380px` | ទូរស័ព្ទដៃតូច |

### 2026-11-18: Login / Register / User menu (ភ្ជាប់ Laravel API)

| # | សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រ Login តាម Figma | `LoginPage.vue`: state Default / Error / Success |
| 2 | ទំព័រ Register តាម Figma | `RegisterPage.vue`: validation, password strength bar, អេក្រង់ "Account created" |
| 3 | ក្រោយ Login លាក់ ចូលប្រព័ន្ធ / ចុះឈ្មោះ | បង្ហាញ ទង់ + កណ្ដឹង + avatar |
| 4 | Panel ពេលចុច avatar | `UserMenu.vue`: ឈ្មោះ, email, មុខងារ, ចាកចេញ |
| 5 | ការពារទំព័រ | Route guard: `requiresAuth` និង `guestOnly` |
| 6 | ភ្ជាប់ Backend ពិត | `src/services/api.js` ហៅ Laravel API |
| 7 | ទំព័រ Service | `ServicePage.vue` និងម៉ឺនុយ Service ក្នុង Navbar |

**🐞 បញ្ហា "Register/Login ជោគជ័យ តែ Database ទទេ"**

| ប្រធានបទ | Before | After |
|---|---|---|
| ឯកសារ `.env` | មានតែ `.env.example` | មាន `.env` ពិត |
| `VITE_USE_MOCK` | `true` | `false` |
| លក្ខខណ្ឌ `api.js` | `!== 'false'` → Mock បើកជាលំនាំដើម | `=== 'true'` → Mock បើកតែពេលសរសេរ `true` |
| កន្លែងរក្សាទុក User | `localStorage` (`clu_mock_users`) | MySQL តាម Laravel (`users` + `students`) |
| Token | ក្លែង `mock-...` | Sanctum ពិតក្នុង `personal_access_tokens` |

**មូលហេតុ៖** Vite អានតែ `.env` (មិនមែន `.env.example`) ហើយកូដចាស់ដាក់ Mock ជា Default ដូច្នេះ Register/Login រត់ក្នុង Browser ប៉ុណ្ណោះ។

**ឯកសារថ្មី៖** `.env`, `src/services/api.js`, `src/stores/auth.js`, `AuthLayout.vue`, `AuthField.vue`, `UserMenu.vue`, `LoginPage.vue`, `RegisterPage.vue`, `PlaceholderPage.vue`, `ServicePage.vue`

**ឯកសារកែ៖** `Navbar.vue`, `Footer.vue`, `router/index.js`, `App.vue` (លាក់ Navbar/Footer លើ Login/Register ដោយ `meta.hideChrome`), `index.html` (font Plus Jakarta Sans), `.env.example`

### 2026-11-17: Layout, Router, Navbar

| # | បញ្ហា / សំណើ | ដំណោះស្រាយ |
|---|---|---|
| 1 | ទំព័រទទេ `Failed to resolve import ./components/HelloWorld.vue` | កែ `App.vue` ឱ្យប្រើ `Navbar` និង `Footer` |
| 2 | រក `seal-inner.svg` មិនឃើញ | លុបចេញពី `Navbar.vue` (ប្រើតែ `clu-logo.png`) |
| 3 | ទំព័រមិនពេញអេក្រង់ ពណ៌ខ្មៅ | ជំនួស `style.css` លំនាំដើមរបស់ Vite |
| 4 | Navbar ចុចតំណមិនបាន | បន្ថែម `vue-router`, ប្តូរ `<a href>` ទៅ `<router-link>` |
| 5 | Categories ជាន់ប៊ូតុង | កែ padding, gap, breakpoint 1280px |
| 6 | Menu នៅកណ្ដាល | `.navbar__inner` ជា grid 3 ផ្នែក |
| 7 | Navbar ជាប់ខាងលើ | `position: sticky; top: 0; z-index: 100` |
| 8 | លាក់ scrollbar | `scrollbar-width: none` និង `::-webkit-scrollbar { display: none }` |
| 9 | Dropdown ក្រោម Books | Physical Books និង Digital Books |

**ឯកសារលែងប្រើ៖** `BooksPage.vue` (ជំនួសដោយ `PhysicalBooksPage.vue` និង `DigitalBooksPage.vue`), `HelloWorld.vue`

---

## 3. Routes (តំណ → ទំព័រ)

ប្រភព: `src/router/index.js`

**ទំព័រសាធារណៈ**

| Path | Name | View |
|---|---|---|
| `/` | `home` | `HomePage.vue` |
| `/books` | — | Redirect → `/physical-books` |
| `/physical-books` | `physical` | `PhysicalBooksPage.vue` |
| `/digital-books` | `digital` | `DigitalBooksPage.vue` |
| `/service` | `service` | `ServicePage.vue` |
| `/about` | `about` | `AboutPage.vue` |
| `/contact` | `contact` | `ContactPage.vue` |
| `/#categories` | — | Anchor ក្នុង Home (scroll រលូន) |

**ទំព័រភ្ញៀវ (`guestOnly`: បើ Login រួច → `home`)**

| Path | Name | View |
|---|---|---|
| `/login` | `login` | `LoginPage.vue` (`hideChrome`) |
| `/register` | `register` | `RegisterPage.vue` (`hideChrome`) |

**ទំព័រដែលត្រូវ Login (`requiresAuth`: បើមិនទាន់ → `/login?redirect=...`)** ឥឡូវជា Placeholder

| Path | Name | Title |
|---|---|---|
| `/dashboard` | `dashboard` | ផ្ទាំងគ្រប់គ្រង |
| `/reservations` | `reservations` | ការកក់ |
| `/my-reports` | `my-reports` | របាយការណ៍ខ្ញុំ |
| `/my-books` | `my-books` | សៀវភៅដែលបានខ្ចី |
| `/account` | `account` | គណនីរបស់ខ្ញុំ |

ផ្សេងៗ៖ `/:pathMatch(.*)*` → `NotFoundPage.vue` (404)

**API ដែល Frontend ហៅ**

| Function | Request |
|---|---|
| `login({email, password})` | `POST /api/login` → `{ token, user }` |
| `register(payload)` | `POST /api/register` |
| `logout(token)` | `POST /api/logout` (Bearer) |
| Home data | `GET /public/home-data` |
| Library info | `GET /public/library-info` |

---

## 4. រចនាសម្ព័ន្ធ Folder

```
CLU26-LMS-IT17-frontend/
├── public/
├── src/
│   ├── assets/            (clu-logo.png, icons/)
│   ├── components/        (Navbar, Footer, UserMenu, AuthLayout, AuthField)
│   ├── i18n/
│   │   ├── index.ts
│   │   └── locales/       (en.json, km.json)
│   ├── router/index.js
│   ├── services/api.js
│   ├── stores/auth.js
│   ├── views/             (Home, PhysicalBooks, DigitalBooks, Service, About,
│   │                       Contact, Login, Register, Placeholder, NotFound)
│   ├── App.vue
│   ├── main.js
│   └── style.css          (CSS កណ្តាលទាំងអស់)
├── .env                   (កុំ Commit)
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 5. ឥរិយាបថ Navbar

- **Desktop:** Logo ឆ្វេង, Menu កណ្ដាល, ភាសា + ប៊ូតុង ស្ដាំ
- **Sticky:** scroll ចុះក្រោម Navbar នៅជាប់ខាងលើ
- **Dropdown Books:** ដាក់ mouse លើ ឬចុច; ចុចកន្លែងផ្សេង ឬ `Esc` ដើម្បីបិទ
- **Language Dropdown:** `ខ្មែរ / EN` ប្តូរភាសាតាម i18n
- **Tablet/Mobile (≤ 1280px):** បង្ហាញប៊ូតុង ☰ ហើយ dropdown ពង្រីកក្នុង menu
- **Active menu:** ទំព័របច្ចុប្បន្នមានពណ៌ក្រហម និងបន្ទាត់ក្រោម

---

## 6. របៀបបញ្ជាក់ថាភ្ជាប់ Database ពិត

1. F12 → **Network** → Register → ត្រូវឃើញ `POST localhost:8000/api/register` (Status **201**)
2. phpMyAdmin → `users`: មាន Account ថ្មី `role_id = 3`
3. `students` មានជួរ `user_id` ត្រូវគ្នា; `personal_access_tokens` មាន Token ក្រោយ Login
4. Token ពិតមិនចាប់ផ្តើមដោយ `mock-`

---

## 7. Git Workflow: Push ចូល develop

**គំរូ Branch**

```
main
└── develop
    ├── feature/student-portal
    ├── feature/librarian-portal
    └── feature/admin-portal
```

**ជំហាន Push ការកែប្រែទៅ `develop`**

```powershell
# 1. រក្សាទុកការកែប្រែជាបណ្តោះអាសន្ន (-u បូកទាំងឯកសារ Untracked ដូច src/i18n/)
git stash -u

# 2. ប្តូរទៅ develop (ដោយគ្មាន -b ព្រោះ develop មានរួចហើយ)
git checkout develop
git pull origin develop

# 3. យកការកែប្រែមកវិញ (កុំរំលងជំហាននេះ)
git stash pop

# 4. ពិនិត្យ រួច Commit
git status
git add .
git commit -m "feat(frontend): redesign navbar, home & service pages, add i18n and central CSS"

# 5. បញ្ចូលកូដពី main
git fetch origin
git merge origin/main

# 6. Push
git push origin develop

```

**ដោះស្រាយ Conflict**

1. បើកឯកសារដែលមាន Conflict ក្នុង VS Code ហើយចុច **Accept Both Changes** (ឬ Resolve in Merge Editor)
2. ត្រូវប្រាកដថាគ្មានសញ្ញា `<<<<<<<`, `=======`, `>>>>>>>` នៅសល់៖
   ```powershell
   Select-String -Path README.md -Pattern '^(<<<<<<<|=======|>>>>>>>)'
   ```
3. `git add .` រួច `git commit --no-edit` ហើយ `git push origin develop`
4. ក្រោយ Push ជោគជ័យ លុប Stash ចាស់៖ `git stash list` → `git stash drop`
5. បើចង់បោះបង់ Merge៖ `git merge --abort`

**កុំ Commit `.env`** (ត្រូវមានក្នុង `.gitignore`)។ ពិនិត្យដោយ `git check-ignore -v .env`។

---

## 8. TODO

- [ ] Forgot password
- [ ] ទំព័រ Dashboard, ការកក់, របាយការណ៍, សៀវភៅដែលបានខ្ចី, គណនី (ឥឡូវជា Placeholder)
- [ ] ទំព័រ Physical / Digital Books ទាញទិន្នន័យពី API
- [ ] ទាញ user ម្តងទៀតពី `/api/me` ពេល refresh
- [ ] ដោះស្រាយ token ផុតកំណត់ (401) ឱ្យ logout ស្វ័យប្រវត្តិ
- [ ] Route Guard តាម Role (`student` / `librarian` / `admin`)
- [ ] ផ្ទៀងផ្ទាត់អត្ថបទ ម៉ោងបើក និង FAQ ក្នុង Service Page ជាមួយ Figma

---

## 9. ចំណាំ

- ក្រោយកែ `.env` ត្រូវ Restart `npm run dev` ជានិច្ច
- ក្រោយបិទ Mock ត្រូវលុប Local Storage និង Session Storage ក្នុង Chrome (F12 → Application → Clear) ដើម្បីកុំឱ្យ Token ក្លែងចាស់នៅសល់ (`clu_token`, `clu_user`)
- បើឃើញ "Cannot reach the server" → Backend មិនរត់ ឬ **CORS** មិនអនុញ្ញាត `http://localhost:5173`
- Backend ត្រឡប់ `role` ជា `student | librarian | admin`; ពេលបន្ថែម Route Guard តាម Role ត្រូវប្រើ `librarian` (មិនមែន `library`)
- ពេល Deploy Production ត្រូវកំណត់ Server ឱ្យ redirect គ្រប់ Path ទៅ `index.html` បើមិនដូច្នោះ Refresh ទំព័រដូច `/about` នឹងចេញ 404
- Footer៖ «ព្រឹត្តិការណ៍» → `/about`, «ច្បាប់ និងសេវាកម្ម» → `/contact` (បណ្ដោះអាសន្ន)

---

_ធ្វើដោយ **MR. SOKHOM THANGCHENG** · 20/Nov/26_


# 📚 Books Catalog (Digital & Physical)

ម៉ូឌុលបង្ហាញសៀវភៅរបស់បណ្ណាល័យ មាន ២ ទំព័រ៖ **Digital Books** និង **Physical Books**។
ពេលនេះ Backend (API) មិនទាន់រួចរាល់ ដូច្នេះទំព័របង្ហាញសារ **"ប្រព័ន្ធបណ្ណាល័យកំពុងធ្វើបច្ចុប្បន្នភាព"** ជំនួសសៀវភៅ។

> ធ្វើដោយ **MR. SOKHOM THANGCHENG** · 20/Nov/2026

---

## 📑 មាតិកា

1. [រចនាសម្ព័ន្ធ Folder](#1-រចនាសម្ព័ន្ធ-folder)
2. [ទំព័រដំណើរការយ៉ាងណា](#2-ទំព័រដំណើរការយ៉ាងណា)
3. [ប៊ូតុងនីមួយៗធ្វើអ្វី](#3-ប៊ូតុងនីមួយៗធ្វើអ្វី)
4. [Digital ខុស Physical ត្រង់ណា](#4-digital-ខុស-physical-ត្រង់ណា)
5. [កែកន្លែងណាខ្លះ · កែពីណាទៅណា · ហេតុអ្វី](#5-កែកន្លែងណាខ្លះ--កែពីណាទៅណា--ហេតុអ្វី)
6. [ពេល Backend រួចរាល់](#6-ពេល-backend-រួចរាល់)
7. [ដោះស្រាយ Error ញឹកញាប់](#7-ដោះស្រាយ-error-ញឹកញាប់)
8. [បញ្ជីការងារបន្ទាប់ (TODO)](#8-បញ្ជីការងារបន្ទាប់-todo)

---

## 1. រចនាសម្ព័ន្ធ Folder

```
src/
├── composables/
│   └── useBooksCatalog.js        ← logic ចម្បង + load() (ទីតាំងតែមួយដែលនឹងហៅ API)
├── components/
│   └── books/
│       ├── BooksCatalog.vue      ← បង្ហាញតាម status (loading / updating / empty / ready)
│       ├── BooksFilterPanel.vue  ← Sidebar តម្រង (ទ្រង់ទ្រាយ, ប្រភេទ, ភាសា, ឆ្នាំ)
│       └── BookCard.vue          ← (មិនទាន់បង្កើត) កាតបង្ហាញសៀវភៅមួយក្បាល
└── views/
    ├── DigitalBooksPage.vue      ← ទំព័រសៀវភៅឌីជីថល
    └── PhysicalBooksPage.vue     ← ទំព័រសៀវភៅរូបវន្ត

BOOKS_DEV_GUIDE.md                ← ឧទាហរណ៍កូដតភ្ជាប់ API (មើល §4)
```

### ឯកសារទាំង ៥ ដែលត្រូវមាន

| ឯកសារ | ទីតាំង |
|---|---|
| `useBooksCatalog.js` | `src/composables/` |
| `BooksCatalog.vue` | `src/components/books/` |
| `BooksFilterPanel.vue` | `src/components/books/` |
| `DigitalBooksPage.vue` | `src/views/` |
| `PhysicalBooksPage.vue` | `src/views/` |

`useBooksCatalog.js` ត្រូវ export ៣ យ៉ាង៖ `BOOKS_STATUS`, `BOOKS_PAGE_SIZE`, `useBooksCatalog`។

---

## 2. ទំព័រដំណើរការយ៉ាងណា

ទំព័រមាន ៣ ផ្នែក៖

- **របារក្រហមខាងលើ** — ប្រអប់ស្វែងរក។ Digital មាន Select "គ្រប់ទ្រង់ទ្រាយ"; Physical មិនមាន ព្រោះសៀវភៅក្រដាសគ្មាន PDF ឬ EPUB។
- **ខាងឆ្វេង** — តម្រង (Filter)៖ ទ្រង់ទ្រាយ/ស្ថានភាព, ប្រភេទសៀវភៅ, ភាសា, ឆ្នាំ។
- **ខាងស្តាំ** — Tab, តម្រៀបតាម, ប៊ូតុងក្រឡា/បញ្ជី និងតំបន់លទ្ធផល។

### Flow

```
អ្នកប្រើចុច Search / Apply / Tab / Sort
        ↓
useBooksCatalog.js  →  load()   ← ទីតាំងតែមួយដែលនឹងហៅ API
        ↓
   status ប្តូរ
        ↓
BooksCatalog.vue មើល status ហើយបង្ហាញ៖
   loading   → "កំពុងផ្ទុក…"
   updating  → "ប្រព័ន្ធកំពុងធ្វើបច្ចុប្បន្នភាព"   ← ស្ថានភាពបច្ចុប្បន្ន
   empty     → "រកមិនឃើញសៀវភៅ"
   ready     → បង្ហាញសៀវភៅ (Book Card)
```

> ⚠️ "កំពុងធ្វើបច្ចុប្បន្នភាព" **មិនមែន error ទេ** — ជាការរចនាដើម្បីរង់ចាំ Backend។

---

## 3. ប៊ូតុងនីមួយៗធ្វើអ្វី

| អ្នកធ្វើ | ពេលនេះកើតអ្វី |
|---|---|
| វាយអត្ថបទ រួចចុច **ស្វែងរក** | ហៅ `load()` → លទ្ធផលនៅតែជាសារដដែល |
| ធីក Checkbox | ចងចាំការជ្រើស តែមិនផ្លាស់ប្តូរអ្វី រហូតដល់ចុច **អនុវត្តតម្រង** |
| ចុច **អនុវត្តតម្រង** / ប្តូរ Tab / ប្តូរ "តម្រៀបតាម" | ហៅ `load()` → លទ្ធផលនៅតែជាសារដដែល |
| ចុច **ព្យាយាមម្តងទៀត** | ហៅ `load()` → លទ្ធផលនៅតែជាសារដដែល |
| ចុចក្រឡា/បញ្ជី | ចងចាំទម្រង់ តែមើលមិនឃើញព្រោះមិនទាន់មានសៀវភៅ |

ទំព័រមើលទៅដូចមិនធ្វើអ្វី ព្រោះ `load()` មិនទាន់ហៅ Backend។ វាគ្រាន់តែកំណត់ status ជា `updating` រាល់ពេល។

---

## 4. Digital ខុស Physical ត្រង់ណា

Sidebar "ប្រភេទសៀវភៅ" មានទាំងពីរទំព័រ ហើយបង្ហាញសារ "ប្រភេទសៀវភៅនឹងបង្ហាញនៅទីនេះ នៅពេលបណ្ណាល័យបន្ថែម" ព្រោះរង់ចាំ API។
ភាពខុសគ្នាគឺនៅ **ជួរ Tab ខាងលើ** (តាម Figma)៖

| | Tab ក្នុង Figma | ប្រភពទិន្នន័យ |
|---|---|---|
| **Digital** | ប្រភេទឯកសារ៖ សៀវភៅអេឡិចត្រូនិក, ទិនានុប្បវត្តិ, និក្ខេបបទ, ឯកសារមេរៀន (៥ Tab) | កំណត់ជាប់ក្នុងកូដ មិនត្រូវការ API |
| **Physical** | ប្រភេទសៀវភៅ៖ Computer Science, Management, Law, Accounting | ត្រូវទាញពី API |

ឈ្មោះប្រភេទសៀវភៅពិតរបស់បណ្ណាល័យមិនទាន់ដឹង ហើយមិនដាក់ទិន្នន័យ Demo
ដូច្នេះ Physical បង្ហាញតែ Tab **"សៀវភៅរូបវន្តទាំងអស់"** មួយ។
មាន comment `TODO(books-categories)` ក្នុង `PhysicalBooksPage.vue`។

---

## 5. កែកន្លែងណាខ្លះ · កែពីណាទៅណា · ហេតុអ្វី

| # | ឯកសារ | កែពី | កែទៅ | ហេតុអ្វី |
|---|---|---|---|---|
| 1 | `useBooksCatalog.js` | ខ្វះ / ទទេ ឬមានតែកូដមួយផ្នែក (គ្មាន `BOOKS_STATUS`) | មាន `export const BOOKS_STATUS = Object.freeze({...})`, `BOOKS_PAGE_SIZE`, `useBooksCatalog` | ដោះស្រាយ Error *does not provide an export named 'BOOKS_STATUS'* |
| 2 | `useBooksCatalog.js` → `load()` | — | កំណត់ status ជា `updating` មិនហៅ API | Backend មិនទាន់រួចរាល់ |
| 3 | `PhysicalBooksPage.vue` | Tab ជាប់ក្នុងកូដ | Tab តែ "ទាំងអស់" មួយ + `TODO(books-categories)` | មិនដឹងឈ្មោះប្រភេទពិត និងមិនដាក់ទិន្នន័យ Demo |
| 4 | `DigitalBooksPage.vue` | — | Tab ៥ កំណត់ក្នុងកូដ | ប្រភេទឯកសារមិនពឹង API |
| 5 | `BooksCatalog.vue` | — | បង្ហាញតាម status ៤ ប្រភេទ | ឱ្យ UI ប្តូរដោយស្វ័យប្រវត្តិពេល API មក |

> 📝 តារាងនេះសង្ខេបពីការពន្យល់ក្នុងការសន្ទនា។ បើមានការកែផ្សេងទៀត សូមបន្ថែមជួរថ្មី។

---

## 6. ពេល Backend រួចរាល់

1. កែតែ `load()` មួយមុខងារក្នុង `useBooksCatalog.js` ឱ្យទាញទិន្នន័យពី API (ឧទាហរណ៍កូដ៖ `BOOKS_DEV_GUIDE.md` §4)។
2. API ឆ្លើយតបមានសៀវភៅ → status ប្តូរទៅ `ready`។ បើ Server បរាជ័យ → ត្រឡប់ទៅ `updating`។
3. បង្កើត `BookCard.vue` សម្រាប់បង្ហាញសៀវភៅ។ សារ "កំពុងធ្វើបច្ចុប្បន្នភាព" នឹងបាត់ ហើយសៀវភៅលេចឡើង។
4. ប្រើ `/categories` តែមួយសម្រាប់ទាំងពីរកន្លែង៖
   - Sidebar (ទាំងពីរទំព័រ) → Checkbox ក្នុង "ប្រភេទសៀវភៅ"
   - Tab របស់ Physical → ប៊ូតុងខាងលើ ពីបញ្ជីដូចគ្នា

---

## 7. ដោះស្រាយ Error ញឹកញាប់

### `does not provide an export named 'BOOKS_STATUS'`

```
The requested module '/src/composables/useBooksCatalog.js'
does not provide an export named 'BOOKS_STATUS' (at BooksCatalog.vue:30:10)
```

**មូលហេតុ** — `useBooksCatalog.js` មិនមាន `export const BOOKS_STATUS`។ ពេលនោះចុច Digital/Physical Books ហើយ Vue Router ផ្ទុក `BooksCatalog.vue` មិនបាន ទើបនៅទំព័រ Categories ដដែល។

**វិធីដោះស្រាយ**

1. បើក `src/composables/useBooksCatalog.js` ក្នុង VS Code ពិនិត្យថាទទេ ឬខ្វះ។
2. លុបទាំងអស់ (`Ctrl+A` → `Delete`)។
3. ចម្លងឯកសារត្រឹមត្រូវ (`Ctrl+A`, `Ctrl+C`) → បិទភ្ជាប់ (`Ctrl+V`) → រក្សាទុក (`Ctrl+S`)។
4. ពិនិត្យថាបន្ទាត់ទី ២០ មាន `export const BOOKS_STATUS = Object.freeze({`។
5. បើនៅតែមាន error៖ បិទ `npm run dev` ដំណើរការឡើងវិញ រួច refresh ដោយ `Ctrl+Shift+R`។
6. ផ្ទៀងផ្ទាត់ឯកសារទាំង ៥ ក្នុង §1 ថាចម្លងពេញលេញ។

---

## 8. បញ្ជីការងារបន្ទាប់ (TODO)

- [ ] តភ្ជាប់ `load()` ទៅ API
- [ ] បង្កើត `BookCard.vue`
- [ ] ទាញ Tab របស់ Physical ពី `/categories` ដោយស្វ័យប្រវត្តិ
- [ ] ទាញ Checkbox "ប្រភេទសៀវភៅ" ក្នុង Sidebar ពី `/categories`

---

**ធ្វើដោយ MR. SOKHOM THANGCHENG · 20/Nov/2026**


# ប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យ សាកលវិទ្យាល័យ ចេនឡា (CLU Library Management System)

**កូដគម្រោង (Project Code):** `CLU26-LMS-IT17`  
**ស្ថាប័ន (Institution):** សាកលវិទ្យាល័យ ចេនឡា (Chenla University)  
**កាលបរិច្ឆេទបច្ចុប្បន្នភាពចុងក្រោយ (Last Updated):** 21 ខែវិច្ឆិកា ឆ្នាំ 2026 (`21.11.2026`)  

---

## មាតិកា (Table of Contents)
1. [សេចក្តីផ្តើម និងបច្ចេកវិទ្យា (Overview & Tech Stack)](#១-សេចក្តីផ្តើម-និងបច្ចេកវិទ្យា-overview--tech-stack)
2. [គោលការណ៍ស្ថាបត្យកម្ម និងសុវត្ថិភាព (Architecture & Security Rules)](#២-គោលការណ៍ស្ថាបត្យកម្ម-និងសុវត្ថិភាព-architecture--security-rules)
3. [តួនាទី សិទ្ធិប្រើប្រាស់ និងច្បាប់បណ្ណាល័យ (RBAC & Library Rules)](#៣-តួនាទី-សិទ្ធិប្រើប្រាស់-និងច្បាប់បណ្ណាល័យ-rbac--library-rules)
4. [រចនាសម្ព័ន្ធគម្រោង (Project Structure)](#៤-រចនាសម្ព័ន្ធគម្រោង-project-structure)
5. [តារាង API Endpoints (`routes/api.php`)](#៥-តារាង-api-endpoints-routesapiphp)
6. [របៀបដំឡើង និងដំណើរការ (Installation & Setup)](#៦-របៀបដំឡើង-និងដំណើរការ-installation--setup)
7. [កំណត់ត្រាការអភិវឌ្ឍ (Development Changelog)](#៧-កំណត់ត្រាការអភិវឌ្ឍ-development-changelog)
8. [ការគ្រប់គ្រង Git Branch & Push Workflow](#៨-ការគ្រប់គ្រង-git-branch--push-workflow)
9. [សមាសភាពក្រុមអភិវឌ្ឍន៍ (Development Team)](#៩-សមាសភាពក្រុមអភិវឌ្ឍន៍-development-team)

---

## ១. សេចក្តីផ្តើម និងបច្ចេកវិទ្យា (Overview & Tech Stack)

**CLU Library Management System (`CLU26-LMS-IT17`)** គឺជាប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យឌីជីថលពេញលេញសម្រាប់សាកលវិទ្យាល័យ ចេនឡា ដែលបំបែកជា ២ Repository ដាច់ដោយឡែកពីគ្នា (`CLU26-LMS-IT17-backend` និង `CLU26-LMS-IT17-frontend`) ដើម្បីគ្រប់គ្រងកាតាឡុកសៀវភៅ ការខ្ចី-សង ការកក់ ការគណនាប្រាក់ពិន័យស្វ័យប្រវត្តិ និងរបាយការណ៍ប្រចាំគ្រា៖

| ផ្នែក (Layer) | បច្ចេកវិទ្យា (Technology) | មុខងារស្នូល (Core Purpose) |
| :--- | :--- | :--- |
| **Backend API** | Laravel 11 (PHP 8.3+) | RESTful API, Business Logic Services, Validation និង Audit Logging |
| **Authentication** | Laravel Sanctum | Token-based Authentication (`Bearer <token>`) និងការការពារ API |
| **Frontend SPA** | Vue 3 (Composition API + Vite) | Single Page Application, Vue Router Guards និង `vue-i18n` (ខ្មែរ / EN) |
| **Database** | MySQL 8 (`clu26_lms_it17`) | ផ្ទុកទិន្នន័យ `users`, `roles`, `books`, `borrow_records`, `fines`, `audit_logs` |
| **Environment** | Laragon / XAMPP + VS Code | Local Development Server (`127.0.0.1:8000` & `localhost:5173`) |

---

## ២. គោលការណ៍ស្ថាបត្យកម្ម និងសុវត្ថិភាព (Architecture & Security Rules)

1. **Zero-Demo & Live MySQL Integration Policy:** លុបបំបាត់ទិន្នន័យក្លែងក្លាយ (Mock/Demo data) ចេញពី Frontend ទាំងស្រុង។ គ្រប់ទំព័រទាំងអស់ត្រូវតភ្ជាប់ទៅកាន់ Laravel API និង MySQL ពិតប្រាកដ ១០០% ដោយបង្ហាញ Loading ឬ Empty State នៅពេល Database មិនទាន់មានទិន្នន័យ។
2. **Multi-Layer RBAC & Token-Derived Identity:** ការពារសិទ្ធិទាំងនៅ Backend (`auth:sanctum` + `CheckRole` Middleware) និង Frontend (`router.beforeEach` + API Interceptor)។ សម្រាប់ប្រតិបត្តិការរបស់និស្សិត ត្រូវទាញ `user_id` ចេញពី Sanctum Token ផ្ទាល់ ដោយហាមទទួលយក ID តាម URL Parameters។
3. **Thin Controllers & Transactional Services:** រក្សា Controller សម្រាប់តែទទួល/ឆ្លើយតប HTTP Request ហើយដាក់ Logic សំខាន់ៗ (កាត់ស្តុក, គណនាប្រាក់ពិន័យ, កត់ត្រា `audit_logs`) នៅក្នុង `app/Services/` ក្រោម `DB::transaction()`។
4. **Input Validation & Mass Assignment Protection:** ប្រើ Form Request Classes, លាក់ `password_hash` ក្នុង `$hidden` និងកំណត់ `$fillable` លើគ្រប់ Model។
5. **Centralized CSS & Clean Vue 3 Separation:** ប្រមូលផ្តុំ CSS ទាំងអស់ទុកក្នុង `src/style.css` តែមួយកន្លែង (ដក `<style>` ចេញពី Views/Components) និងគាំទ្រ Responsive គ្រប់ទំហំអេក្រង់។

---

## ៣. តួនាទី សិទ្ធិប្រើប្រាស់ និងច្បាប់បណ្ណាល័យ (RBAC & Library Rules)

### ក. តួនាទីទាំង ៣ ក្នុងប្រព័ន្ធ (`roles` table)
* **`admin` (`role_id = 1` — អ្នកគ្រប់គ្រងប្រព័ន្ធ):**
  * គ្រប់គ្រងគណនី និងកែប្រែ Role អ្នកប្រើប្រាស់ (`Student`, `Librarian`, `Admin`)។
  * ត្រួតពិនិត្យកំណត់ហេតុសកម្មភាព (`Audit Logs`), សុវត្ថិភាពប្រព័ន្ធ និងការ Backup ទិន្នន័យ។
  * កំណត់គោលការណ៍បណ្ណាល័យ (`library_settings`) និងពិនិត្យរបាយការណ៍ស្ថិតិរួម។
* **`librarian` (`role_id = 2` — បណ្ណារក្ស):**
  * គ្រប់គ្រងបញ្ជីសៀវភៅ CRUD (បន្ថែមសៀវភៅថ្មី, កែប្រែព័ត៌មាន, Upload គម្របសៀវភៅ)។
  * អនុម័តការខ្ចីសៀវភៅ ទទួលសៀវភៅសងវិញ និងកែប្រែព័ត៌មានសមាជិកនិស្សិត។
  * ទាញរបាយការណ៍ប្រចាំថ្ងៃ សប្តាហ៍ ខែ និងឆ្នាំ សម្រាប់បោះពុម្ពខ្នាត **A4**។
* **`student` (`role_id = 3` — និស្សិត):**
  * ស្វែងរកសៀវភៅតាមចំណងជើង អ្នកនិពន្ធ ឬ ISBN និងពិនិត្យចំនួនសៀវភៅនៅសល់ (`available_copies`)។
  * ស្នើសុំខ្ចី/កក់សៀវភៅ តាមដានថ្ងៃកំណត់សង ប្រវត្តិខ្ចី-សង និងប្រាក់ពិន័យផ្ទាល់ខ្លួន។

### ខ. ច្បាប់ និងលក្ខខណ្ឌបណ្ណាល័យ (Library Rules)
| ច្បាប់កំណត់ (Rule) | តម្លៃ (Value) | កំណត់សម្គាល់ (Behavior) |
| :--- | :--- | :--- |
| រយៈពេលខ្ចីសៀវភៅលំនាំដើម | **14 ថ្ងៃ** | អាចពន្យារពេលខ្ចីបានតាមលក្ខខណ្ឌកំណត់ |
| អត្រាផាកពិន័យយឺតយ៉ាវ | **$0.25 / ថ្ងៃ** | គណនាដោយស្វ័យប្រវត្តិនៅពេល `due_date < today` |
| កម្រិតផ្អាកសិទ្ធិខ្ចី (Auto-Block) | ជំពាក់លើស **$5.00** | ប្រព័ន្ធនឹងរារាំងការខ្ចីថ្មី ហើយបង្ហាញសារ៖ *"ការខ្ចីរបស់អ្នកលើសកំណត់ សូមធ្វើតាមការណែនាំ សូមអរគុណ"* |

---

## ៤. រចនាសម្ព័ន្ធគម្រោង (Project Structure)

```text
CLU26-LMS-IT17/
├── CLU26-LMS-IT17-backend/                  # Laravel 11 REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── AuthController.php           # Register, Login, Me, Logout (Sanctum)
│   │   │   │   ├── PublicHomeController.php     # Public index & library settings API
│   │   │   │   ├── AdminUserController.php      # Admin user & role management API
│   │   │   │   ├── AuditLogController.php       # System audit logs API
│   │   │   │   ├── LibrarySettingController.php # Library rules & settings API
│   │   │   │   ├── BookManagementController.php # Staff/Admin book CRUD API
│   │   │   │   ├── CirculationController.php    # Issue & return processing API
│   │   │   │   └── StudentPortalController.php  # Student loans & reservations API
│   │   │   └── Middleware/
│   │   │       └── CheckRole.php                # RBAC & account status guard
│   │   └── Models/
│   │       └── User.php                         # Mapped to role_id, full_name, password_hash
│   ├── bootstrap/
│   │   └── app.php                              # Registered 'role' middleware alias
│   ├── routes/
│   │   └── api.php                              # 24 role-protected API routes
│   └── tests/
│       └── Feature/
│           └── RoleMiddlewareTest.php           # Automated RBAC security tests
│
└── CLU26-LMS-IT17-frontend/                 # Vue 3 SPA
    └── src/
        ├── i18n/
        │   ├── index.ts                         # vue-i18n setup (km / en)
        │   └── locales/
        │       ├── km.json                      # ភាសាខ្មែរ
        │       └── en.json                      # English
        ├── components/
        │   ├── Navbar.vue                       # Logo only + Language Flag Dropdown
        │   ├── Footer.vue                       # University contact & hours footer
        │   └── UserMenu.vue                     # Authenticated profile dropdown
        ├── router/
        │   └── index.js                         # Role route guards & auto-redirection
        ├── services/
        │   └── api.js                           # Live fetch client + 401/403 interceptor
        ├── stores/
        │   └── auth.js                          # Reactive auth state & role helpers
        ├── views/
        │   ├── HomePage.vue                     # Full-screen Hero, Typewriter & 3D Books
        │   ├── ServicePage.vue                  # Dynamic library services & FAQ
        │   ├── LoginPage.vue                    # Sanctum login view
        │   ├── RegisterPage.vue                 # Student registration view
        │   └── PlaceholderPage.vue              # Role dashboard placeholder
        └── style.css                            # Centralized responsive CSS

        # Chenla University Library Management System (CLU26-LMS-IT17)

A comprehensive Library Management System built with Laravel 11 (REST API), Vue 3 (Composition API), and MySQL 8.
Khmer version: [README.km.md](README.km.md)

## Roles & Permissions

The system enforces strict Role-Based Access Control (RBAC) across three primary roles:

### 1. Student / Member
* **Catalog Access:** Browse, search, and view available book copies in real-time.
* **Borrow & Return:** Submit borrow requests and return borrowed books.
* **Loan History:** Track current loans, past returns, and incurred fines.
* **Auto-Block System:** If a student's unpaid fines exceed **$5.00**, the system automatically blocks further borrowing and displays the localized alert: *"ការខ្ចីរបស់អ្នកលើសកំណត់ សូមធ្វើតាមការណែនាំ សូមអរគុណ"* (Your borrowing limit is exceeded. Please follow the instructions. Thank you).

### 2. Librarian
* **Book Management (CRUD):** Add new books, update catalog details, and manage book categories.
* **Circulation Processing:** Approve student borrow requests and process book returns.
* **Member Management:** Edit student information and update membership requirements.
* **Reporting:** Generate circulation and overdue reports filtered by Daily, Weekly, Monthly, or Yearly criteria, fully formatted for **A4 Printing**.

### 3. Admin
* **Role Management:** Upgrade or modify system roles (Student, Librarian, Admin).
* **Audit Logs:** Track and review comprehensive system activity logs to see who performed which action and when.
* **Security & Backup:** Manage system security policies and execute database backups.
* **System Reports:** Access high-level analytics, overall statistics, and financial summaries.

## Library Rules
| Rule | Value |
| ------ | ------ |
| Default loan period | 14 days |
| Overdue fine rate | $0.25 per day |
| Borrowing blocked threshold | Unpaid fines > **$5.00** |

# Frontend (CLU26-LMS-IT17-frontend)

កាលបរិច្ឆេទ៖ 2026-12-14

## អ្វីដែលបានកែប្រែ

| ឯកសារ | ការកែប្រែ | ស្ថានភាព |
|---|---|---|
| `src/views/HomePage.vue` | Auto-refresh ៣០ វិនាទី, រក្សាទិន្នន័យចាស់ពេលមាន error | ពិនិត្យ compile ប៉ុណ្ណោះ |
| `src/views/CategoriesPage.vue` | Auto-refresh ៣០ វិនាទី | ពិនិត្យ compile ប៉ុណ្ណោះ |
| `src/composables/useBooksCatalog.js` | Auto-refresh កាតាឡុក, ប្រើតែតម្រងដែលបានអនុវត្ត | សាកល្បងជាមួយ API ក្លែងក្លាយ |

បានពិនិត្យដោយមិនកែ៖ `BooksCatalog.vue`, `BooksFilterPanel.vue`, `router/index.js`

`HomePage.vue` និង `CategoriesPage.vue` ត្រូវការ `src/composables/useAutoRefresh.js`។

## Backlog

- [ ] កែតំណ "មើលលម្អិត" ក្នុង `HomePage.vue` ទៅ route `book-detail` (បានណែនាំ មិនទាន់បញ្ជាក់ថាបានកែ)
- [ ] សាកល្បង auto-refresh ក្នុង browser៖ Home, Categories, កាតាឡុក, ទំព័រលម្អិត
- [ ] កែចំនួន "លទ្ធផល" ខុស ពេលធីកប្រភេទច្រើនជាងមួយ (`useBooksCatalog.js`)
- [ ] ពិនិត្យថាទំព័រលម្អិតបង្ហាញ description
- [ ] ពិនិត្យថាកាតសៀវភៅបង្ហាញឈ្មោះប្រភេទ (column ក្នុង database គឺ `name_en`)
- [ ] ពិនិត្យទំព័រសៀវភៅឌីជីថល



# CLU26-LMS-IT17 — Frontend

ផ្នែកមុខនៃប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យ សាកលវិទ្យាល័យចេនឡា (Chenla University Library Management System)។

- **Stack:** Vue 3, Vite, vue-router, vue-i18n (ខ្មែរ/English), Tailwind CSS v4 (ទំព័រ Books)
- **Backend repo:** https://github.com/Cheng369khmer/CLU26-LMS-IT17-backend
- **Figma:** https://www.figma.com/design/Cj31XVZoeOzR8lH8seb6Pe/CLU-26-LMS-Online
- **Author:** MR. SOKHOM THANGCHENG · **Updated:** 30 Dec 2026

## Setup

```powershell
npm install
Copy-Item .env.example .env   # ធ្វើតែពេលមិនទាន់មាន .env
npm run dev                   # http://localhost:5173
```

```dotenv
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=false
```

ត្រូវ run backend (`php artisan serve`) ក្នុងពេលតែមួយ។ ក្រោយកែ `.env` ត្រូវ restart `npm run dev`។ កុំ commit `.env`។

Build: `npm run build`

## មុខងារ

| Portal | ទំព័រ |
|---|---|
| Admin | Dashboard, Users, Roles & Permissions, Books, Services, Reports, Payments, Overdue, Audit Log, Login History, Settings, Backup/Restore, Announcements |
| Librarian | Dashboard, Books, Categories & Authors, Students, Circulation, Fines, Reports, Digital Books, Services |
| Student | Dashboard, My Books, Reservations, My Reports, Account (មូលដ្ឋាន) |

**Books:** Grid/List view, Add/Edit (ត្រូវជ្រើស Category ខ្លួនឯង, ISBN ១៣ ខ្ទង់, barcode)។

## Folder សំខាន់ៗ

```
src/
├── components/   # admin, books, reports, layouts
├── views/        # admin, librarian, ទំព័រសាធារណៈ និងនិស្សិត
├── services/     # api.js
├── composables/  # useAuth ...
├── i18n/         # km.json, en.json
└── router/
```

## Git

`feature/*` → Pull Request (review ១ នាក់) → `main`

## TODO

- [ ] រចនា Student Portal តាម Figma
- [ ] សាក Manual Test ទំព័រថ្មីក្នុង browser