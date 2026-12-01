import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { Column, Ticket } from '@/api/types'
import BoardColumn from '@/components/BoardColumn.vue'

const ticket = (id: number, status: Ticket['status']): Ticket => ({
  id,
  board_id: 1,
  title: `Ticket ${id}`,
  description: null,
  tag: 'Feature',
  status,
  ai: false,
  assignee: 'OC',
  status_changed_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
})

const column = (status: Column['status'], tickets: Ticket[], extra: Partial<Column> = {}): Column => ({
  status,
  label: status,
  count: tickets.length,
  wip_limit: null,
  over_limit: false,
  tickets,
  ...extra,
})

describe('BoardColumn', () => {
  it('shows the WIP limit and flags going over it', () => {
    const tickets = [1, 2, 3, 4].map((id) => ticket(id, 'progress'))
    const wrapper = mount(BoardColumn, {
      props: { column: column('progress', tickets, { wip_limit: 3, over_limit: true }) },
    })

    expect(wrapper.find('.count').text()).toBe('4 / 3')
    expect(wrapper.classes()).toContain('over-limit')
  })

  it('shows only the last three done tickets and a link to the rest', () => {
    const tickets = [1, 2, 3, 4, 5].map((id) => ticket(id, 'done'))
    const wrapper = mount(BoardColumn, { props: { column: column('done', tickets) } })

    expect(wrapper.findAll('.done-card').map((c) => c.find('h3').text())).toEqual([
      'Ticket 3',
      'Ticket 4',
      'Ticket 5',
    ])
    expect(wrapper.find('.see-all').text()).toContain('(5)')
  })

  it('asks to move a ticket when its action is used', async () => {
    const wrapper = mount(BoardColumn, { props: { column: column('todo', [ticket(9, 'todo')]) } })

    await wrapper.find('.link-btn').trigger('click')

    expect(wrapper.emitted('step')?.[0]?.[1]).toBe(1)
    expect(wrapper.emitted('open')).toBeUndefined()
  })

  it('opens the details when the card is clicked', async () => {
    const wrapper = mount(BoardColumn, { props: { column: column('todo', [ticket(9, 'todo')]) } })

    await wrapper.find('.card h3').trigger('click')

    expect(wrapper.emitted('open')).toHaveLength(1)
  })
})
