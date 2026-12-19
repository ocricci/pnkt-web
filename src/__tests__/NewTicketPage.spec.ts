import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import NewTicketPage from '@/components/NewTicketPage.vue'

const board = vi.hoisted(() => ({
  createTicket: vi.fn<(input: { title: string; tag: string }) => Promise<{ id: number } | { error: string }>>(),
}))
vi.mock('@/composables/useBoard', async () => {
  const { ref } = await import('vue')
  return { useBoard: () => ({ tags: ref(['web']), createTicket: board.createTicket }) }
})

async function open() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: { render: () => null } },
      { path: '/boards/:boardId', name: 'board', component: { render: () => null } },
      { path: '/tickets/new', name: 'new-ticket', component: NewTicketPage },
      { path: '/tickets/:id', name: 'ticket', component: { render: () => null } },
    ],
  })
  await router.push('/tickets/new')
  const wrapper = mount(NewTicketPage, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

describe('NewTicketPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('starts in the title', async () => {
    const { wrapper } = await open()

    expect(document.activeElement).toBe(wrapper.find('.title-input').element)
    wrapper.unmount()
  })

  it('creates the ticket and continues to it, marked as just created', async () => {
    board.createTicket.mockResolvedValue({ id: 42 })
    const { wrapper, router } = await open()

    await wrapper.find('.title-input').setValue(' Ship it ')
    await wrapper.find('.tag-input').setValue('web')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(board.createTicket).toHaveBeenCalledWith({ title: 'Ship it', tag: 'web' })
    expect(router.currentRoute.value.fullPath).toBe('/tickets/42')
    expect(router.options.history.state.created).toBe(true)
    wrapper.unmount()
  })

  it('shows the red label when the title or tag is missing', async () => {
    const { wrapper } = await open()

    await wrapper.find('.title-input').setValue('Ship it')
    await wrapper.find('form').trigger('submit')

    expect(board.createTicket).not.toHaveBeenCalled()
    expect(wrapper.find('.ticket-error').text()).toBe('Tag is required')
    expect(document.activeElement).toBe(wrapper.find('.tag-input').element)
    wrapper.unmount()
  })
})
