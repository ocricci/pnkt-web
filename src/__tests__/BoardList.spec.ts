import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import BoardList from '@/components/BoardList.vue'

const api = vi.hoisted(() => ({
  boards: vi.fn<() => Promise<unknown>>(),
  createBoard: vi.fn<(title: string) => Promise<unknown>>(),
}))
vi.mock('@/api/client', () => ({ api }))

const summary = (id: number, title: string, todo: number, progress: number) => ({
  id,
  title,
  description: null,
  todo_count: todo,
  progress_count: progress,
  created_at: '2026-12-02T10:00:00Z',
  updated_at: '2026-12-02T10:00:00Z',
})

async function open() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/boards', name: 'boards', component: BoardList },
      { path: '/boards/:boardId', name: 'board', component: { render: () => null } },
    ],
  })
  await router.push('/boards')
  const wrapper = mount(BoardList, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

describe('BoardList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.boards.mockResolvedValue([summary(1, 'PNKT', 2, 1), summary(2, 'Studio', 0, 0)])
  })

  it('shows each board as a box with what is to do and in progress', async () => {
    const { wrapper } = await open()
    const boxes = wrapper.findAll('a.board-box')

    expect(boxes).toHaveLength(2)
    expect(boxes[0]!.find('h2').text()).toBe('PNKT')
    expect(boxes[0]!.findAll('.board-box-counts span').map((s) => s.text())).toEqual(['2 to do', '·', '1 in progress'])
    expect(boxes[1]!.attributes('href')).toBe('/boards/2')
    wrapper.unmount()
  })

  it('creates a board from the ghost box and opens it', async () => {
    api.createBoard.mockResolvedValue(summary(3, 'Garden', 0, 0))
    const { wrapper, router } = await open()

    await wrapper.find('button.new-board-box').trigger('click')
    const input = wrapper.find('.new-board-box input')
    expect(document.activeElement).toBe(input.element)

    await input.setValue('  Garden ')
    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(api.createBoard).toHaveBeenCalledWith('Garden')
    expect(router.currentRoute.value.fullPath).toBe('/boards/3')
    wrapper.unmount()
  })

  it('puts the ghost back on Escape', async () => {
    const { wrapper } = await open()

    await wrapper.find('button.new-board-box').trigger('click')
    const input = wrapper.find('.new-board-box input')
    await input.setValue('Garden')
    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.find('button.new-board-box').exists()).toBe(true)
    expect(api.createBoard).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('keeps the name and shows why when creating fails', async () => {
    api.createBoard.mockRejectedValue(new Error('The title field is required.'))
    const { wrapper } = await open()

    await wrapper.find('button.new-board-box').trigger('click')
    const input = wrapper.find('.new-board-box input')
    await input.setValue('Garden')
    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(wrapper.find('.new-board-error').text()).toBe('The title field is required.')
    expect((input.element as HTMLInputElement).value).toBe('Garden')
    wrapper.unmount()
  })
})
