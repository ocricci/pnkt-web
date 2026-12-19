import type { Board, BoardChanges, BoardSummary, BoardView, Comment, NewTicket, Ticket, TicketChanges, TicketDetails, TicketStatus } from './types'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string[]> = {},
  ) {
    super(message)
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? response.statusText, data?.errors)
  }
  return data as T
}

export const api = {
  boards: () => request<BoardSummary[]>('GET', '/boards'),
  createBoard: (title: string) => request<Board>('POST', '/boards', { title }),
  board: (id: number) => request<BoardView>('GET', `/boards/${id}`),
  updateBoard: (id: number, changes: BoardChanges) => request<Board>('PATCH', `/boards/${id}`, changes),

  createTicket: (boardId: number, input: NewTicket) =>
    request<Ticket>('POST', `/boards/${boardId}/tickets`, input),
  deleteTicket: (id: number) => request<null>('DELETE', `/tickets/${id}`),
  updateTicket: (id: number, changes: TicketChanges) => request<Ticket>('PATCH', `/tickets/${id}`, changes),
  ticket: (id: number) => request<TicketDetails>('GET', `/tickets/${id}`),
  moveTicket: (id: number, status: TicketStatus) =>
    request<Ticket>('PUT', `/tickets/${id}/status`, { status }),
  addComment: (ticketId: number, body: string) =>
    request<Comment>('POST', `/tickets/${ticketId}/comments`, { body }),
}
