import type { Board, CreateTicketPayload, UpdateTicketPayload } from '../types';

const BASE = '/api';

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // Boards
  getBoards: () => req<Board[]>('/boards'),
  getBoard: (id: string) => req<Board>(`/boards/${id}`),
  createBoard: (data: { name: string; description?: string }) =>
    req<Board>('/boards', { method: 'POST', body: JSON.stringify(data) }),
  updateBoard: (id: string, data: { name?: string; description?: string }) =>
    req<Board>(`/boards/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteBoard: (id: string) => req<void>(`/boards/${id}`, { method: 'DELETE' }),

  // Columns
  createColumn: (data: { board_id: string; name: string; color?: string }) =>
    req('/columns', { method: 'POST', body: JSON.stringify(data) }),
  updateColumn: (id: string, data: { name?: string; color?: string }) =>
    req(`/columns/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  reorderColumns: (column_ids: string[]) =>
    req('/columns/reorder', { method: 'POST', body: JSON.stringify({ column_ids }) }),
  deleteColumn: (id: string) => req(`/columns/${id}`, { method: 'DELETE' }),

  // Tickets
  createTicket: (data: CreateTicketPayload) =>
    req('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  updateTicket: (id: string, data: UpdateTicketPayload) =>
    req(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  moveTicket: (ticket_id: string, to_column_id: string, position: number) =>
    req('/tickets/move', { method: 'POST', body: JSON.stringify({ ticket_id, to_column_id, position }) }),
  reorderTickets: (ticket_ids: string[], column_id: string) =>
    req('/tickets/reorder', { method: 'POST', body: JSON.stringify({ ticket_ids, column_id }) }),
  deleteTicket: (id: string) => req(`/tickets/${id}`, { method: 'DELETE' }),
};
