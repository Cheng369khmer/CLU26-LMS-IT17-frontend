import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../stores/auth'

const routes = [
  { path: "/", name: "home", component: () => import("../views/HomePage.vue"), meta: { title: "Home" } },
  { path: "/books", redirect: "/physical-books" },
  { path: "/categories", name: "categories", component: () => import("../views/CategoriesPage.vue"), meta: { title: "Categories" } },
  { path: "/physical-books", name: "physical", component: () => import("../views/PhysicalBooksPage.vue"), meta: { title: "Physical Books" } },
  { path: "/digital-books", name: "digital", component: () => import("../views/DigitalBooksPage.vue"), meta: { title: "Digital Books" } },
  { path: "/service", name: "service", component: () => import("../views/ServicePage.vue"), meta: { title: "Service" } },
  { path: "/about", name: "about", component: () => import("../views/AboutPage.vue"), meta: { title: "About" } },
  { path: "/contact", name: "contact", component: () => import("../views/ContactPage.vue"), meta: { title: "Contact Us" } },
  { path: "/login", name: "login", component: () => import("../views/LoginPage.vue"), meta: { title: "Sign in", hideChrome: true, guestOnly: true } },
  { path: "/register", name: "register", component: () => import("../views/RegisterPage.vue"), meta: { title: "Create account", hideChrome: true, guestOnly: true } },

  // Pages that need a signed-in user (placeholders for now)
  ...[
    { path: "/dashboard", name: "dashboard", title: "ផ្ទាំងគ្រប់គ្រង" },
    { path: "/reservations", name: "reservations", title: "ការកក់" },
    { path: "/my-reports", name: "my-reports", title: "របាយការណ៍ខ្ញុំ" },
    { path: "/my-books", name: "my-books", title: "សៀវភៅដែលបានខ្ចី" },
    { path: "/account", name: "account", title: "គណនីរបស់ខ្ញុំ" },
  ].map((p) => ({ path: p.path, name: p.name, component: () => import("../views/PlaceholderPage.vue"), meta: { title: p.title, requiresAuth: true } })),
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundPage.vue"), meta: { title: "404" } },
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