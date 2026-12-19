import { createRouter, createWebHistory } from 'vue-router'
import NewTicketPage from '@/components/NewTicketPage.vue'
import TicketPage from '@/components/TicketPage.vue'

// A board is on screen (App.vue) except on the boards list; a ticket opens as a page laid on top of its board...
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: { render: () => null } },
    { path: '/boards', name: 'boards', component: { render: () => null } },
    {
      path: '/boards/:boardId(\\d+)',
      name: 'board',
      component: { render: () => null },
    },
    { path: '/tickets/new', name: 'new-ticket', component: NewTicketPage },
    {
      path: '/tickets/:id(\\d+)',
      name: 'ticket',
      component: TicketPage,
      props: (route) => ({ id: Number(route.params.id) }),
    },
  ],
})
