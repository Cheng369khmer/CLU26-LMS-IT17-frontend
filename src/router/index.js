import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../stores/auth'
import AdminLayout from '../components/AdminLayout.vue' // <--- Import AdminLayout ដែលបានរៀបចំរួច

// ១. មុខងារកំណត់ទំព័រដើមតាម Role នីមួយៗពេល Login រួច
function getDashboardByRole(role) {
  if (role === 'admin') return '/admin/dashboard'
  if (role === 'librarian' || role === 'library') return '/librarian/dashboard'
  return '/student/dashboard'
}

const routes = [
  // ================= ទំព័រសាធារណៈ (Public Routes - នរណាក៏ចូលបាន) =================
  { path: "/", name: "home", component: () => import("../views/HomePage.vue"), meta: { title: "Home" } },
  { path: "/books", redirect: "/physical-books" },
  { path: "/home/books/:id", name: "book-detail", component: () => import("../views/BookDetailPage.vue"), meta: { title: "Book Details" } }, // <--- បន្ថែមថ្មី (ទំព័រលម្អិតសៀវភៅ)
  { path: "/categories", name: "categories", component: () => import("../views/CategoriesPage.vue"), meta: { title: "Categories" } },
  { path: "/physical-books", name: "physical", component: () => import("../views/PhysicalBooksPage.vue"), meta: { title: "Physical Books" } },
  { path: "/digital-books", name: "digital", component: () => import("../views/DigitalBooksPage.vue"), meta: { title: "Digital Books" } },
  { path: "/service", name: "service", component: () => import("../views/ServicePage.vue"), meta: { title: "Service" } },
  { path: "/about", name: "about", component: () => import("../views/AboutPage.vue"), meta: { title: "About" } },
  { path: "/contact", name: "contact", component: () => import("../views/ContactPage.vue"), meta: { title: "Contact Us" } },

  // ================= ទំព័រសម្រាប់ភ្ញៀវមិនទាន់ Login (Guest Only) =================
  { path: "/login", name: "login", component: () => import("../views/LoginPage.vue"), meta: { title: "Sign in", hideChrome: true, guestOnly: true } },
  { path: "/register", name: "register", component: () => import("../views/RegisterPage.vue"), meta: { title: "Create account", hideChrome: true, guestOnly: true } },

  // ទំព័រពេលគ្មានសិទ្ធិចូលប្រើ (403 Unauthorized)
  { path: "/unauthorized", name: "unauthorized", component: () => import("../views/NotFoundPage.vue"), meta: { title: "Unauthorized" } },

  // ================= ADMIN & LIBRARIAN PORTAL (ប្រើប្រាស់ AdminLayout រួមគ្នា) =================
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, hideChrome: true }, // បិទ Navbar/Footer សាធារណៈ ព្រោះ AdminLayout មាន Sidebar ខ្លួនឯងរួចហើយ
    children: [
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('../views/admin/AdminDashboardView.vue'),
        meta: { title: 'ផ្ទាំងគ្រប់គ្រង Admin', roles: ['admin'] } // ត្រឹម Admin ទេទើបចូលបាន
      },
      {
        path: 'books/management',
        name: 'books-management',
        component: () => import('../views/admin/BooksManagementView.vue'),
        meta: { title: 'គ្រប់គ្រងសៀវភៅ', roles: ['admin', 'librarian', 'library'] }
      },
      {
        path: 'services/management',
        name: 'admin-services-management',
        component: () => import('../views/admin/ServiceManagementView.vue'),
        meta: { title: 'គ្រប់គ្រងទំព័រសេវាកម្ម', roles: ['admin', 'librarian', 'library'] }
      },
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('../views/admin/AdminUsersPage.vue'),
        meta: { title: 'គ្រប់គ្រងអ្នកប្រើប្រាស់', roles: ['admin'] }
      },
      {
        // ម៉ាទ្រីសសិទ្ធិ: កំណត់ថា Librarian និង Student ធ្វើអ្វីបានខ្លះ (Admin តែប៉ុណ្ណោះ)
        path: 'permissions',
        name: 'admin-permissions',
        component: () => import('../views/admin/AdminPermissionsPage.vue'),
        meta: { title: 'ម៉ាទ្រីសសិទ្ធិ', roles: ['admin'] }
      },
      {
        // របាយការណ៍ R1-R3: មើល, Export CSV, Print (Admin និង Librarian)
        path: 'reports',
        name: 'admin-reports',
        component: () => import('../views/admin/AdminReportsPage.vue'),
        meta: { title: 'របាយការណ៍', roles: ['admin', 'librarian', 'library'] }
      }
    ]
  },

  // សម្រាប់ Librarian Dashboard បំបែកដោយឡែក
  {
    path: "/librarian/dashboard",
    name: "librarian-dashboard",
    component: () => import("../views/PlaceholderPage.vue"),
    meta: { title: "ផ្ទាំងបណ្ណារក្ស", requiresAuth: true, roles: ["librarian", "library", "admin"] },
  },

  // ================= ទំព័រការពារសម្រាប់ STUDENT =================
  {
    path: "/student/dashboard",
    name: "student-dashboard",
    component: () => import("../views/PlaceholderPage.vue"),
    meta: { title: "ផ្ទាំងនិស្សិត", requiresAuth: true, roles: ["student"] },
  },

  // ================= ទំព័រទូទៅដែលត្រូវការ Login (គ្រប់ Role ចូលបាន) =================
  ...[
    { path: "/dashboard", name: "dashboard", title: "ផ្ទាំងគ្រប់គ្រង" },
    { path: "/reservations", name: "reservations", title: "ការកក់" },
    { path: "/my-reports", name: "my-reports", title: "របាយការណ៍ខ្ញុំ" },
    { path: "/my-books", name: "my-books", title: "សៀវភៅដែលបានខ្ចី" },
    { path: "/account", name: "account", title: "គណនីរបស់ខ្ញុំ" },
  ].map((p) => ({
    path: p.path,
    name: p.name,
    component: () => import("../views/PlaceholderPage.vue"),
    meta: { title: p.title, requiresAuth: true },
  })),

  // 404 Not Found (ត្រូវនៅបាតក្រោមគេជានិច្ច)
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundPage.vue"), meta: { title: "404" } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: "smooth", top: 100 }
    return { top: 0 }
  },
})

// ================= Navigation Guard ការពារគ្រប់ Route =================
router.beforeEach((to) => {
  const { isLoggedIn, user } = useAuth()
  const userRole = user.value?.role

  // ១. បើមិនទាន់ Login តែចង់ចូលទំព័រការពារ -> រុញទៅ /login
  if (to.meta.requiresAuth && !isLoggedIn.value) {
    return { name: "login", query: { redirect: to.fullPath } }
  }

  // ២. បើ Login រួចហើយ តែចូល /login ឬ /register -> រុញទៅ Dashboard តាម Role របស់គេ
  if (to.meta.guestOnly && isLoggedIn.value) {
    return getDashboardByRole(userRole)
  }

  // ៣. បើចូល /dashboard ទូទៅ -> រុញទៅ Dashboard តាម Role ស្វ័យប្រវត្តិ
  if (to.path === "/dashboard" && isLoggedIn.value) {
    return getDashboardByRole(userRole)
  }

  // ៤. ពិនិត្យសិទ្ធិ Role (ឧ. Student លួចវាយ URL /admin/dashboard -> រុញទៅ /unauthorized)
  if (to.meta.roles && !to.meta.roles.includes(userRole)) {
    return { name: "unauthorized" }
  }
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? ""} | Chenla University Library`
})

export default router