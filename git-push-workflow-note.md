# កំណត់ត្រា៖ Push Code ទៅ GitHub និង Merge ចូល Main

គម្រោង: **CLU26-LMS-IT17** (Frontend + Backend)
Branch: `feature/admin-portal` → `main`
ខ្លឹមសារ: Admin Users, Reports R1-R3, Role Management (Admin / Librarian / Student)

---

## 1. ច្បាប់សំខាន់ៗ

- Repo មាន **ពីរដាច់ពីគ្នា** (frontend, backend) ត្រូវធ្វើទាំងពីរ
- មុន commit ត្រូវពិនិត្យ branch ជានិច្ច៖ `git branch` (ត្រូវមាន `*` នៅ `feature/admin-portal`)
- កុំ commit ផ្ទាល់លើ `main`
- Merge **backend មុន** រួច frontend ដើម្បីកុំឲ្យ frontend ហៅ API ដែលមិនទាន់មាន

---

## 2. Push កូដធម្មតា (ករណីនៅ branch ត្រូវ)

```powershell
git branch
git status
git add .
git commit -m "feat: admin users page, reports R1-R3, role management"
git push origin feature/admin-portal
```

> ព្រមាន `LF will be replaced by CRLF` គឺជាការជូនដំណឹងរបស់ Windows មិនមែនកំហុសទេ

---

## 3. ប្រសិនបើកំពុងនៅលើ `main` ហើយមានកូដមិនទាន់ commit

កំហុស: `Your local changes would be overwritten by checkout`

ដំណោះស្រាយ ប្រើ stash (រួមទាំងឯកសារ untracked)៖

```powershell
git stash push -u -m "admin portal work"
git checkout feature/admin-portal
git stash pop
```

បើ `stash pop` ប្រាប់ថា `already exists` គឺឯកសារនោះមានក្នុង branch រួចហើយ។ ពិនិត្យដោយ៖

```powershell
git checkout "stash@{0}" -- <ឯកសារ...>
git status
git diff "stash@{0}" -- <ឯកសារ...>
```

- `git diff` គ្មានលទ្ធផល = ឯកសារដូចគ្នា កូដមិនបាត់
- ក្នុង PowerShell ត្រូវដាក់ `" "` ព័ទ្ធ `stash@{0}` បើមិនដូច្នោះនឹងកើត `bad revision 'stash@'`

---

## 4. បង្កើត Pull Request (PR)

1. បើក repo លើ GitHub → ចុច **Compare & pull request**
2. base = `main`, compare = `feature/admin-portal`
3. ពិនិត្យ **"Able to merge"** និងចំនួន files changed
4. បំពេញ title + description រួចចុច **Create pull request**

---

## 5. Merge PR ពេលជាប់ Branch Protection

អាការ: `Review required` / `Merging is blocked` (ត្រូវការ approve 1 នាក់)

ដោយសារអ្នកជា **Owner**៖

1. ធីក **"Merge without waiting for requirements to be met (bypass rules)"**
2. ចុច **Merge pull request**
3. ចុច **Confirm bypass rules and merge**

ជម្រើសផ្សេង: ឲ្យមិត្តក្រុមដែលមានសិទ្ធិ write ជា Reviewer ហើយ Approve។

**Frontend**: បើ branch behind main ចុច **Update branch** មុន merge។

---

## 6. ក្រោយ Merge (Local)

```powershell
git checkout main
git pull origin main
```

**Backend** បន្ថែម៖

```powershell
php artisan migrate
php artisan db:seed --class=PermissionSeeder
```

- `Nothing to migrate` = migration រត់រួចហើយ ធម្មតា

---

## 7. តេស្តចុងក្រោយ

Backend: `php artisan serve`
Frontend: `npm run dev`

- [ ] Login ជា Admin
- [ ] **Users**: កំណត់ role Admin / Librarian / Student បាន
- [ ] **Reports**: R1, R2, R3 បង្ហាញទិន្នន័យ

---

## 8. Git Stash សង្ខេប

| ពាក្យបញ្ជា | មានន័យ |
|---|---|
| `git stash push -u -m "ឈ្មោះ"` | រក្សាទុកការកែប្រែបណ្តោះអាសន្ន (រួមទាំង untracked) |
| `git stash list` | មើលបញ្ជី stash |
| `git stash pop` | យក stash មកវិញ ហើយលុបចេញពីបញ្ជី (បើគ្មាន error) |
| `git stash apply` | យក stash មកវិញ តែទុក stash ដដែល |
| `git stash drop` | លុប stash ចុងក្រោយ |

### លុប stash ដោយសុវត្ថិភាព

```powershell
git branch backup-admin-work "stash@{0}"   # backup ជាមុន (ស្រេចចិត្ត)
git stash drop
```

### ហៅ stash ដែលលុបមកវិញ

ពេល drop Git បង្ហាញ hash `Dropped refs/stash@{0} (a1b2c3d...)` ចម្លងទុក ហើយ៖

```powershell
git stash apply a1b2c3d
```

បើភ្លេច hash៖

```powershell
git fsck --unreachable | Select-String commit
```

---

## 9. Checklist សង្ខេប

- [x] Backend: push `feature/admin-portal`
- [x] Backend: PR #10 merge ចូល `main`
- [x] Backend: `migrate` + `PermissionSeeder`
- [x] Frontend: push `feature/admin-portal`
- [x] Frontend: PR merge ចូល `main`
- [x] `git pull origin main` នៅ local ទាំងពីរ
- [x] តេស្ត Users + Reports R1-R3
- [ ] (ស្រេចចិត្ត) `git stash drop` នៅ repo backend
- [ ] (ស្រេចចិត្ត) បិទ PR #12 ចាស់ បើនៅបើក

# Update Log — CLU Library Management System

**ឈ្មោះ:** សុខុម ថាងចេង · **Subject:** Mini Project · **ថ្ងៃ:** ៣០ ធ្នូ ២០២៦

`BE` = backend · `FE` = frontend

## ១. Admin

**បានធ្វើ**
- Audit Log, Login History (Export CSV), System Settings
- Backup, Download, Restore
- Announcements និងកណ្ដឹងជូនដំណឹង
- Roles & Permissions រចនាថ្មីតាម Figma
- ទំព័រ Payments និង Overdue

**Files**

| Repo | File | ការកែ |
|---|---|---|
| FE | `src/views/admin/AdminExtraView.vue` | ថ្មី |
| FE | `src/components/AdminLayout.vue` | កណ្ដឹងជូនដំណឹង |
| FE | `src/components/admin/PermissionMatrixCard.vue` | រចនាថ្មី |
| BE | `app/Http/Controllers/PortalController.php` | ថ្មី |
| BE | `app/Http/Middleware/RecordLogin.php` | ថ្មី |
| BE | `app/Http/Controllers/AdminPermissionController.php` | ចំនួនអ្នកប្រើ |
| BE | `app/Http/Controllers/AuditLogController.php` | ទិន្នន័យ ៥០០ ជួរ |
| BE | `app/Services/LibraryServiceManagementService.php` | កែតារាង Audit Log |

## ២. Admin និង Librarian (Books)

**បានធ្វើ**
- Add/Edit Book តាម wireframe: ជ្រើស Category ខ្លួនឯង, ISBN ១៣ ខ្ទង់, barcode, អនុញ្ញាតឱ្យខ្ចី
- Grid View និង List View ថ្មី
- កែកំហុសការលុបសៀវភៅ និង Audit Log

**Files**

| Repo | File |
|---|---|
| FE | `src/views/admin/BooksManagementView.vue` |
| FE | `src/components/books/` : `BookForm.vue`, `BooksToolbar.vue`, `BooksGridView.vue`, `BooksListView.vue`, `BookCoverImage.vue`, `types.ts`, `books.css` |
| FE | `package.json`, `package-lock.json`, `vite.config.js` (Tailwind) |
| BE | `app/Http/Requests/StoreBookRequest.php`, `UpdateBookRequest.php` |
| BE | `app/Models/Book.php`, `app/Http/Resources/BookResource.php` |
| BE | `app/Services/BookCatalogService.php` |
| BE | `app/Http/Controllers/CirculationController.php` |
| BE | `database/migrations/2026_12_29_000000_add_edition_and_borrowable_to_books.php` |

## ៣. Librarian

**បានធ្វើ**
- Dashboard, Circulation (ខ្ចី បន្ត សង), Students, Fines, Overdue
- Categories & Authors, Digital Books, Reports

**Files (ការងារ Librarian ក្នុង code ដែលបានផ្ញើ)**

| Repo | File |
|---|---|
| FE | `src/components/LibrarianLayout.vue` |
| FE | `src/views/librarian/` : Dashboard, Circulation, Students, Fines, Overdue, Taxonomies, DigitalBooks, Reports, `staff.css`, `useStaff.js` |
| BE | `app/Http/Controllers/LibrarianController.php` |
| BE | `app/Http/Controllers/LibrarianDashboardController.php` |
| BE | `app/Http/Controllers/CategoryController.php`, `LoanReportController.php` |

## ៤. Students

**បានធ្វើ (មូលដ្ឋាន)**
- Dashboard, My Books, Reservations (បោះបង់បាន), My Reports, Account (ប្ដូរពាក្យសម្ងាត់)

**នៅសល់:** រចនាតាម Figma

**Files**

| Repo | File |
|---|---|
| FE | `src/views/StudentPortalView.vue` |
| BE | `app/Http/Controllers/PortalController.php` |

## ៥. ប្រើរួម និង Test

| Repo | File |
|---|---|
| FE | `src/router/index.js` |
| BE | `routes/api.php` |
| BE | `database/factories/UserFactory.php` |
| BE | `tests/Feature/` : `BookFormTest.php`, `PortalTest.php`, `RoleMiddlewareTest.php` |

`php artisan test` លើម៉ាស៊ីន: **ជាប់ ៩/៩ (69 assertions)**

## ៦. នៅសល់

- [ ] Student Portal តាម Figma
- [ ] Manual Test ទំព័រទាំងអស់ និងភ្ជាប់ screenshot
- [ ] កែ ISBN សៀវភៅចាស់ ២៨ ក្បាល
- [ ] ពិដានចំនួនពិន័យ
- [ ] Commit, push, Pull Request និង merge


# លំហូរ Student Portal

```mermaid
flowchart TD
  A[Login] --> B[Dashboard]
  B --> C[ស្វែងរកសៀវភៅ]
  C --> D{មានក្នុងស្តុក?}
  D -->|មាន| E[ស្នើសុំខ្ចី: pending]
  D -->|អស់| F[កក់: waiting]
  E -->|និស្សិតបោះបង់| X[cancelled]
  E --> G{បណ្ណារក្សពិនិត្យ}
  G -->|បដិសេធ| R[rejected]
  G -->|អនុម័ត| H[សៀវភៅដែលបានខ្ចី]
  H --> I[យកមកសងនៅបណ្ណាល័យ]
  I --> J{យឺត?}
  J -->|ទេ| K[ប្រវត្តិ]
  J -->|យឺត| L[ពិន័យ]
  L --> M[បង់នៅបណ្ណាល័យ]
  M --> K
```

| ជំហាន | និស្សិតធ្វើ | ទំព័រ |
|---|---|---|
| ១ | ចូលប្រព័ន្ធ មើលសង្ខេប | `/student/dashboard` |
| ២ | ស្វែងរកសៀវភៅ | `/physical-books` |
| ៣ | ស្នើសុំខ្ចី | `/borrow-request` |
| ៤ | មើលសៀវភៅដែលបានខ្ចី | `/my-books` |
| ៥ | មើល ឬបោះបង់ការកក់ | `/reservations` |
| ៦ | មើលប្រវត្តិ និងពិន័យ | `/my-reports` |
| ៧ | ប្ដូរពាក្យសម្ងាត់ | `/account` |

បណ្ណារក្សអនុម័តនៅ `/librarian/borrow-requests` ហើយកត់ការសងនៅ `/librarian/circulation`។