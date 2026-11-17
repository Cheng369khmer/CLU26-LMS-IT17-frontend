import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: "/", name: "home", component: () => import("../views/HomePage.vue"), meta: { title: "Home" } },
  { path: "/books", redirect: "/physical-books" },
  { path: "/physical-books", name: "physical", component: () => import("../views/PhysicalBooksPage.vue"), meta: { title: "Physical Books" } },
  { path: "/digital-books", name: "digital", component: () => import("../views/DigitalBooksPage.vue"), meta: { title: "Digital Books" } },
  { path: "/about", name: "about", component: () => import("../views/AboutPage.vue"), meta: { title: "About" } },
  { path: "/contact", name: "contact", component: () => import("../views/ContactPage.vue"), meta: { title: "Contact Us" } },
  { path: "/login", name: "login", component: () => import("../views/LoginPage.vue"), meta: { title: "ចូលប្រព័ន្ធ" } },
  { path: "/register", name: "register", component: () => import("../views/RegisterPage.vue"), meta: { title: "ចុះឈ្មោះសមាជិក" } },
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

router.afterEach((to) => {
  document.title = `${to.meta.title ?? ""} | Chenla University Library`
})

export default router