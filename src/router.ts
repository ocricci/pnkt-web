import { createRouter, createWebHistory } from 'vue-router'
import NewTicketPage from '@/components/NewTicketPage.vue'
import TicketPage from '@/components/TicketPage.vue'

// The board is always on screen (App.vue); a ticket opens as a page laid on top of it...
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'board', component: { render: () => null } },
    { path: '/tickets/new', name: 'new-ticket', component: NewTicketPage },
    {
      path: '/tickets/:id(\\d+)',
      name: 'ticket',
      component: TicketPage,
      props: (route) => ({ id: Number(route.params.id) }),
    },
  ],
})
