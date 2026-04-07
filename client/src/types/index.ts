export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface Ticket {
  id: string;
  column_id: string;
  board_id: string;
  title: string;
  description: string;
  priority: Priority;
  assignee: string;
  due_date: string;
  tags: string[];
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Column {
  id: string;
  board_id: string;
  name: string;
  color: string;
  position: number;
  created_at: string;
  tickets: Ticket[];
}

export interface Board {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  columns: Column[];
}

export interface CreateTicketPayload {
  column_id: string;
  board_id: string;
  title: string;
  description?: string;
  priority?: Priority;
  assignee?: string;
  due_date?: string;
  tags?: string[];
}

export interface UpdateTicketPayload {
  title?: string;
  description?: string;
  priority?: Priority;
  assignee?: string;
  due_date?: string;
  tags?: string[];
  column_id?: string;
}
