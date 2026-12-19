import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { TicketDetails } from '@/api/types'
import TicketPage from '@/components/TicketPage.vue'

const now = new Date().toISOString()
const ticket = (): TicketDetails => ({
  id: 2,
  board_id: 1,
  title: 'Migrate existing boards',
  description: 'Build an importer.',
  tag: 'Migration',
  status: 'progress',
  ai: true,
  assignee: 'AI',
  status_changed_at: now,
  created_at: now,
  updated_at: now,
  comments: [],
  events: [
    { id: 3, ticket_id: 2, actor: 'OC', action: 'moved', change: 'To Do → In Progress', created_at: now, updated_at: now },
    { id: 1, ticket_id: 2, actor: 'AI', action: 'created', change: 'To Do', created_at: now, updated_at: now },
  ],
})

const api = vi.hoisted(() => ({
  ticket: vi.fn<(id: number) => Promise<unknown>>(),
  addComment: vi.fn<(id: number, body: string) => Promise<unknown>>(),
  deleteTicket: vi.fn<(id: number) => Promise<unknown>>(),
  updateTicket: vi.fn<(id: number, changes: unknown) => Promise<unknown>>(),
  board: vi.fn<(id: number) => Promise<unknown>>(),
}))
vi.mock('@/api/client', () => ({ api }))

async function open(created = false) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: { render: () => null } },
      { path: '/boards/:boardId', name: 'board', component: { render: () => null } },
      { path: '/tickets/new', name: 'new-ticket', component: { render: () => null } },
      { path: '/tickets/:id', name: 'ticket', component: TicketPage, props: (r) => ({ id: Number(r.params.id) }) },
    ],
  })
  await router.push({ path: '/tickets/2', state: created ? { created: true } : {} })
  const wrapper = mount(TicketPage, { props: { id: 2 }, global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

describe('TicketPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.ticket.mockResolvedValue(ticket())
  })

  it('shows the ticket as a page with its counts and audit log', async () => {
    const { wrapper } = await open()

    expect(wrapper.find('.sheet-head').text()).toContain('TCK-002')
    expect(wrapper.find('.sheet-head').text()).toContain('Created by AI')
    expect(wrapper.find('.sheet-title').text()).toBe('Migrate existing boards')
    expect(wrapper.find('.status-pill').text()).toBe('In Progress')
    expect(wrapper.find('#tab-audit .tab-count').text()).toBe('2')
    expect(wrapper.find('.log').text()).toContain('OC moved this ticket')
    wrapper.unmount()
  })

  it('goes back to the board on Escape and from the back link', async () => {
    const { wrapper, router } = await open()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')

    await router.push('/tickets/2')
    expect(wrapper.find('.back-link').text()).toBe('← Back to the board')
    await wrapper.find('.back-link').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('home')
    wrapper.unmount()
  })

  it('adds a comment and clears the box', async () => {
    api.addComment.mockResolvedValue({})
    const { wrapper } = await open()
    api.ticket.mockResolvedValue({
      ...ticket(),
      comments: [{ id: 9, ticket_id: 2, body: 'Looks good', author: 'OC', created_at: now, updated_at: now }],
    })

    await wrapper.find('textarea').setValue('  Looks good  ')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.addComment).toHaveBeenCalledWith(2, 'Looks good')
    expect(wrapper.find('.comments li.new').text()).toContain('Looks good')
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
    wrapper.unmount()
  })

  it('asks before deleting, then returns to the board', async () => {
    api.deleteTicket.mockResolvedValue(null)
    const { wrapper, router } = await open()

    await wrapper.find('.quiet-delete').trigger('click')
    expect(api.deleteTicket).not.toHaveBeenCalled()

    await wrapper.find('.btn-danger').trigger('click')
    await flushPromises()

    expect(api.deleteTicket).toHaveBeenCalledWith(2)
    expect(router.currentRoute.value.name).toBe('home')
    wrapper.unmount()
  })

  it('says so when the ticket no longer exists', async () => {
    api.ticket.mockRejectedValue(new Error('not found'))
    const { wrapper } = await open()

    expect(wrapper.find('.sheet-missing').text()).toContain("doesn't exist anymore")
    wrapper.unmount()
  })

  it('edits the description in place', async () => {
    api.updateTicket.mockResolvedValue({})
    const { wrapper } = await open()

    await wrapper.find('.full-description').trigger('click')
    const textarea = wrapper.find('.description-editor textarea')
    expect((textarea.element as HTMLTextAreaElement).value).toBe('Build an importer.')

    api.ticket.mockResolvedValue({ ...ticket(), description: 'Build an importer, with a preview.' })
    await textarea.setValue('Build an importer, with a preview.')
    await wrapper.find('.description-editor').trigger('submit')
    await flushPromises()

    expect(api.updateTicket).toHaveBeenCalledWith(2, { description: 'Build an importer, with a preview.' })
    expect(wrapper.find('.description-editor').exists()).toBe(false)
    expect(wrapper.find('.full-description').text()).toBe('Build an importer, with a preview.')
    wrapper.unmount()
  })

  it('leaves the editor, not the page, on Escape', async () => {
    const { wrapper, router } = await open()

    await wrapper.find('.full-description').trigger('click')
    await wrapper.find('.description-editor textarea').trigger('keydown', { key: 'Escape' })
    await flushPromises()

    expect(wrapper.find('.description-editor').exists()).toBe(false)
    expect(router.currentRoute.value.name).toBe('ticket')
    expect(api.updateTicket).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('opens a new ticket with the description editor ready to type in', async () => {
    api.ticket.mockResolvedValue({ ...ticket(), description: null })
    const { wrapper } = await open(true)

    const textarea = wrapper.find('.description-editor textarea')
    expect(textarea.exists()).toBe(true)
    expect(document.activeElement).toBe(textarea.element)
    wrapper.unmount()
  })

  it('offers to create another ticket after creating one', async () => {
    const { wrapper, router } = await open(true)

    expect(wrapper.find('.sheet-nav').text()).toContain('or create a new ticket')
    await wrapper.findAll('.sheet-nav a')[1]!.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('new-ticket')
    wrapper.unmount()
  })

  it('only offers that after creating a ticket', async () => {
    const { wrapper } = await open()

    expect(wrapper.find('.sheet-nav').text()).not.toContain('create a new ticket')
    wrapper.unmount()
  })

  it('offers to add a description when there is none', async () => {
    api.ticket.mockResolvedValue({ ...ticket(), description: null })
    const { wrapper } = await open()

    await wrapper.find('.add-description').trigger('click')

    expect(wrapper.find('.description-editor textarea').exists()).toBe(true)
    wrapper.unmount()
  })
})
