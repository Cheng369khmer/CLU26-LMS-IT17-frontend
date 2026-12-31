import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../stores/auth'
<<<<<<< Updated upstream
=======
import AdminLayout from '../components/AdminLayout.vue'
import StudentLayout from '../components/StudentLayout.vue'

const ROLE_DASHBOARDS = {
  admin: '/admin/dashboard',
  librarian: '/librarian/dashboard',
  library: '/librarian/dashboard',
}

function getDashboardByRole(role) {
  return ROLE_DASHBOARDS[role] ?? '/student/dashboard'
}

const placeholderPage = () => import('../views/PlaceholderPage.vue')
>>>>>>> Stashed changes

const routes = [
  { path: "/", name: "home", component: () => import("../views/HomePage.vue"), meta: { title: "Home" } },
  { path: "/books", redirect: "/physical-books" },
  { path: "/physical-books", name: "physical", component: () => import("../views/PhysicalBooksPage.vue"), meta: { title: "Physical Books" } },
  { path: "/digital-books", name: "digital", component: () => import("../views/DigitalBooksPage.vue"), meta: { title: "Digital Books" } },
  { path: "/service", name: "service", component: () => import("../views/ServicePage.vue"), meta: { title: "Service" } },
  { path: "/about", name: "about", component: () => import("../views/AboutPage.vue"), meta: { title: "About" } },
  { path: "/contact", name: "contact", component: () => import("../views/ContactPage.vue"), meta: { title: "Contact Us" } },
  { path: "/login", name: "login", component: () => import("../views/LoginPage.vue"), meta: { title: "Sign in", hideChrome: true, guestOnly: true } },
  { path: "/register", name: "register", component: () => import("../views/RegisterPage.vue"), meta: { title: "Create account", hideChrome: true, guestOnly: true } },

<<<<<<< Updated upstream
  // Pages that need a signed-in user (placeholders for now)
  ...[
    { path: "/dashboard", name: "dashboard", title: "ផ្ទាំងគ្រប់គ្រង" },
    { path: "/reservations", name: "reservations", title: "ការកក់" },
    { path: "/my-reports", name: "my-reports", title: "របាយការណ៍ខ្ញុំ" },
    { path: "/my-books", name: "my-books", title: "សៀវភៅដែលបានខ្ចី" },
    { path: "/account", name: "account", title: "គណនីរបស់ខ្ញុំ" },
  ].map((p) => ({ path: p.path, name: p.name, component: () => import("../views/PlaceholderPage.vue"), meta: { title: p.title, requiresAuth: true } })),
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundPage.vue"), meta: { title: "404" } },
=======
  // Guest Only
  { path: '/login', name: 'login', component: () => import('../views/LoginPage.vue'), meta: { title: 'Sign in', hideChrome: true, guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('../views/RegisterPage.vue'), meta: { title: 'Create account', hideChrome: true, guestOnly: true } },
  { path: '/unauthorized', name: 'unauthorized', component: () => import('../views/NotFoundPage.vue'), meta: { title: 'Unauthorized' } },

  // ADMIN PORTAL
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, hideChrome: true, roles: ['admin'] },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'admin-dashboard', component: () => import('../views/admin/AdminDashboardView.vue'), meta: { title: 'ផ្ទាំងគ្រប់គ្រង Admin' } },
      { path: 'books/management', name: 'books-management', component: () => import('../views/admin/BooksManagementView.vue'), meta: { title: 'គ្រប់គ្រងសៀវភៅ', roles: ['admin', 'librarian', 'library'] } },
      { path: 'services/management', name: 'admin-services-management', component: () => import('../views/admin/ServiceManagementView.vue'), meta: { title: 'គ្រប់គ្រងទំព័រសេវាកម្ម', roles: ['admin', 'librarian', 'library'] } },
      { path: 'users', name: 'admin-users', component: () => import('../views/admin/AdminUsersPage.vue'), meta: { title: 'គ្រប់គ្រងអ្នកប្រើប្រាស់' } },
      { path: 'permissions', name: 'admin-permissions', component: () => import('../views/admin/AdminPermissionsPage.vue'), meta: { title: 'តួនាទី និងការអនុញ្ញាត' } },
      { path: 'reports', name: 'admin-reports', component: () => import('../views/admin/ReportsView.vue'), meta: { title: 'របាយការណ៍', roles: ['admin', 'librarian', 'library'] } },
      { path: 'borrow-requests', name: 'admin-borrow-requests', component: () => import('../views/BorrowRequestView.vue'), meta: { title: 'Borrow Requests' } },
      { path: 'circulation', name: 'admin-circulation', component: () => import('../views/librarian/CirculationView.vue'), meta: { title: 'Circulation' } },
      { path: 'fines', name: 'admin-fines', component: () => import('../views/librarian/FinesView.vue'), meta: { title: 'Fines' } },
      { path: 'reports/borrowing', name: 'admin-borrowing', component: () => import('../views/admin/LoanReport.vue'), meta: { title: 'Borrowing report' } },
      { path: 'reports/returns', name: 'admin-returns', component: () => import('../views/admin/LoanReport.vue'), meta: { title: 'Return report' } },
      { path: 'reports/payments', name: 'admin-payments', component: () => import('../views/librarian/FinesView.vue'), props: { initial: 'paid' }, meta: { title: 'Payment report' } },
      { path: 'reports/overdue', name: 'admin-overdue', component: () => import('../views/librarian/OverdueView.vue'), meta: { title: 'Overdue & fines report' } },
      { path: 'audit-logs', name: 'admin-audit-logs', component: () => import('../views/admin/AdminExtraView.vue'), meta: { title: 'Audit Log' } },
      { path: 'login-history', name: 'admin-login-history', component: () => import('../views/admin/AdminExtraView.vue'), meta: { title: 'Login History' } },
      { path: 'settings', name: 'admin-settings', component: () => import('../views/admin/AdminExtraView.vue'), meta: { title: 'System Settings' } },
      { path: 'backup', name: 'admin-backup', component: () => import('../views/admin/AdminExtraView.vue'), meta: { title: 'Backup / Restore' } },
      { path: 'announcements', name: 'admin-announcements', component: () => import('../views/admin/AdminExtraView.vue'), meta: { title: 'Announcements' } },
    ],
  },

  // LIBRARIAN PORTAL
  {
    path: '/librarian',
    component: AdminLayout,
    meta: { requiresAuth: true, hideChrome: true, roles: ['librarian', 'library', 'admin'] },
    children: [
      { path: '', redirect: '/librarian/dashboard' },
      { path: 'dashboard', name: 'librarian-dashboard', component: () => import('../views/librarian/LibrarianDashboardView.vue'), meta: { title: 'ផ្ទាំងបណ្ណារក្ស' } },
      { path: 'books', name: 'librarian-books', component: () => import('../views/admin/BooksManagementView.vue'), meta: { title: 'គ្រប់គ្រងសៀវភៅ' } },
      { path: 'books/management', redirect: '/librarian/books' },
      { path: 'services/management', name: 'librarian-services', component: () => import('../views/admin/ServiceManagementView.vue'), meta: { title: 'គ្រប់គ្រងទំព័រសេវាកម្ម' } },
      { path: 'taxonomies', name: 'librarian-taxonomies', component: () => import('../views/librarian/TaxonomiesView.vue'), meta: { title: 'ប្រភេទ និងអ្នកនិពន្ធ' } },
      { path: 'students', name: 'librarian-students', component: () => import('../views/librarian/StudentsView.vue'), meta: { title: 'និស្សិត' } },
      { path: 'borrow-requests', name: 'librarian-borrow-requests', component: () => import('../views/BorrowRequestView.vue'), meta: { title: 'Borrow Requests' } },
      { path: 'circulation', name: 'librarian-circulation', component: () => import('../views/librarian/CirculationView.vue'), meta: { title: 'Circulation' } },
      { path: 'fines', name: 'librarian-fines', component: () => import('../views/librarian/FinesView.vue'), meta: { title: 'ហួសកំណត់ និងពិន័យ' } },
      { path: 'reports', name: 'librarian-reports', component: () => import('../views/admin/ReportsView.vue'), meta: { title: 'របាយការណ៍' } },
      { path: 'reports/borrowing', name: 'librarian-borrowing', component: () => import('../views/admin/LoanReport.vue'), meta: { title: 'Borrowing report' } },
      { path: 'reports/returns', name: 'librarian-returns', component: () => import('../views/admin/LoanReport.vue'), meta: { title: 'Return report' } },
      { path: 'reports/payments', name: 'librarian-payments', component: () => import('../views/librarian/FinesView.vue'), props: { initial: 'paid' }, meta: { title: 'Payment report' } },
      { path: 'reports/overdue', name: 'librarian-overdue', component: () => import('../views/librarian/OverdueView.vue'), meta: { title: 'Overdue & fines report' } },
      { path: 'digital-books', name: 'librarian-digital-books', component: () => import('../views/librarian/DigitalBooksView.vue'), meta: { title: 'សៀវភៅឌីជីថល' } },
    ],
  },

  // STUDENT PORTAL
  {
    path: '/',
    component: StudentLayout,
    meta: { requiresAuth: true, hideChrome: true, roles: ['student'] },
    children: ['student/dashboard', 'my-books', 'reservations', 'my-reports', 'account'].map((path) => ({
      path,
      name: path === 'student/dashboard' ? 'student-dashboard' : path,
      component: () => import('../views/StudentPortalView.vue'),
      meta: { title: 'Student Portal' },
    })).concat({ path: 'borrow-request', name: 'borrow-request', component: () => import('../views/BorrowRequestView.vue'), meta: { title: 'Borrow Request' } }),
  },

  // Common Auth Routes
  {
    path: '/dashboard',
    name: 'dashboard',
    component: placeholderPage,
    meta: { title: 'ផ្ទាំងគ្រប់គ្រង', requiresAuth: true },
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundPage.vue'), meta: { title: '404' } },
>>>>>>> Stashed changes
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Supports links like /#categories, otherwise scroll to top on page change
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: "smooth", top: 100 }
    return { top: 0 }
  },
})

// Route guards: protect private pages, keep signed-in users away from login/register
router.beforeEach((to) => {
  const { isLoggedIn } = useAuth()
  if (to.meta.requiresAuth && !isLoggedIn.value) return { name: 'login', query: { redirect: to.fullPath } }
  if (to.meta.guestOnly && isLoggedIn.value) return { name: 'home' }
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? ""} | Chenla University Library`
})

export default router