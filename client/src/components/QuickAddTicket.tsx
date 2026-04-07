import { useState } from 'react';
import { api } from '../lib/api';
import type { Ticket } from '../types';

interface QuickAddTicketProps {
  columnId: string;
  boardId: string;
  onCreated: (t: Ticket) => void;
  onCancel: () => void;
}

export function QuickAddTicket({ columnId, boardId, onCreated, onCancel }: QuickAddTicketProps) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const ticket = await api.createTicket({ column_id: columnId, board_id: boardId, title: title.trim() }) as Ticket;
      onCreated(ticket);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--accent)', padding: 10, animation: 'fadeIn 0.15s ease' }}>
      <textarea
        autoFocus
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
          if (e.key === 'Escape') onCancel();
        }}
        placeholder="Ticket title... (Enter to save)"
        style={{ minHeight: 60, marginBottom: 8, resize: 'none' }}
      />
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading || !title.trim()}>
          {loading ? '...' : 'Add'}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
