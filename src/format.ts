import type { EventAction, TicketEvent, TicketStatus } from './api/types'

export const ORDER: TicketStatus[] = ['todo', 'progress', 'done']

export const STATUS_LABEL: Record<TicketStatus, string> = {
  todo: 'To Do',
  progress: 'In Progress',
  done: 'Done',
}

// The board has a single person for now...
export const PEOPLE = { OC: 'OC', AI: 'AI assistant' } as const

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const ticketCode = (id: number) => `TCK-${String(id).padStart(3, '0')}`

export function ageLabel(since: string, now: number): string {
  const ms = now - Date.parse(since)
  if (ms < MINUTE) return 'just now'
  if (ms < HOUR) return Math.floor(ms / MINUTE) + 'm'
  if (ms < DAY) return Math.floor(ms / HOUR) + 'h'
  return Math.floor(ms / DAY) + 'd'
}

export const fmt = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

export const fmtShort = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

const ACTION_TEXT: Record<EventAction, string> = {
  created: 'created this ticket',
  renamed: 'renamed it to',
  tagged: 'added the tag',
  description_edited: 'edited the description',
  moved: 'moved this ticket',
  commented: 'left a comment',
}

export function eventText(event: TicketEvent): string {
  if (event.action === 'tagged' && event.change?.includes('→')) return 'changed the tag'
  return ACTION_TEXT[event.action]
}
