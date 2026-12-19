export type TicketStatus = 'todo' | 'progress' | 'done'
export type Actor = 'OC' | 'AI'
export type EventAction =
  | 'created'
  | 'renamed'
  | 'tagged'
  | 'description_edited'
  | 'moved'
  | 'commented'

export interface Board {
  id: number
  title: string
  description: string | null
  created_at: string
  updated_at: string
}

/** A board in the boards list, with how many tickets wait and how many are being worked on. */
export interface BoardSummary extends Board {
  todo_count: number
  progress_count: number
}

export interface BoardChanges {
  title?: string
  description?: string | null
}

export interface Ticket {
  id: number
  board_id: number
  title: string
  description: string | null
  tag: string
  status: TicketStatus
  ai: boolean
  assignee: Actor
  status_changed_at: string
  created_at: string
  updated_at: string
}

export interface Column {
  status: TicketStatus
  label: string
  count: number
  wip_limit: number | null
  over_limit: boolean
  tickets: Ticket[]
}

export interface BoardView extends Board {
  columns: Column[]
}

export interface Comment {
  id: number
  ticket_id: number
  body: string
  author: Actor
  created_at: string
  updated_at: string
}

export interface TicketEvent {
  id: number
  ticket_id: number
  actor: Actor
  action: EventAction
  change: string | null
  created_at: string
  updated_at: string
}

export interface TicketDetails extends Ticket {
  comments: Comment[]
  events: TicketEvent[]
}

export interface NewTicket {
  title: string
  tag: string
  description?: string | null
}

export interface TicketChanges {
  title?: string
  tag?: string
  description?: string | null
}
