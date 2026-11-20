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