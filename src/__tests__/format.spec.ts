import { describe, expect, it } from 'vitest'
import type { TicketEvent } from '@/api/types'
import { ageLabel, eventText, ticketCode } from '@/format'

const now = Date.now()
const at = (msAgo: number) => new Date(now - msAgo).toISOString()

describe('ticketCode', () => {
  it('pads ids to three digits', () => {
    expect(ticketCode(7)).toBe('TCK-007')
    expect(ticketCode(1234)).toBe('TCK-1234')
  })
})

describe('ageLabel', () => {
  it('uses the largest whole unit', () => {
    expect(ageLabel(at(10_000), now)).toBe('just now')
    expect(ageLabel(at(5 * 60_000), now)).toBe('5m')
    expect(ageLabel(at(3 * 3_600_000), now)).toBe('3h')
    expect(ageLabel(at(2 * 86_400_000), now)).toBe('2d')
  })
})

describe('eventText', () => {
  const event = (action: TicketEvent['action'], change: string | null = null) =>
    ({ id: 1, ticket_id: 1, actor: 'OC', action, change, created_at: '', updated_at: '' }) as TicketEvent

  it('describes each action like the mockup', () => {
    expect(eventText(event('moved', 'To Do → Done'))).toBe('moved this ticket')
    expect(eventText(event('tagged', 'Design'))).toBe('added the tag')
    expect(eventText(event('tagged', 'Design → Spec'))).toBe('changed the tag')
    expect(eventText(event('commented'))).toBe('left a comment')
  })
})
