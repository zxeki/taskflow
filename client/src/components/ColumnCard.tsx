import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { MoreHorizontal, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import type { Column, Ticket } from '../types';
import { api } from '../lib/api';
import { SortableTicket } from './SortableTicket';
import { QuickAddTicket } from './QuickAddTicket';

interface ColumnCardProps {
  column: Column;
  boardId: string;
  isAddingTicket: boolean;
  onStartAdd: () => void;
  onCancelAdd: () => void;
  onTicketCreated: (t: Ticket) => void;
  onTicketClick: (t: Ticket) => void;
  onColumnUpdated: (c: Column) => void;
  onColumnDeleted: (id: string) => void;
}

const COLORS = ['#8b5cf6','#f59e0b','#10b981','#3b82f6','#ef4444','#ec4899','#14b8a6','#f97316'];

export function ColumnCard({
  column, boardId, isAddingTicket,
  onStartAdd, onCancelAdd, onTicketCreated, onTicketClick,
  onColumnUpdated, onColumnDeleted,
}: ColumnCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(column.name);
  const [editColor, setEditColor] = useState(column.color);

  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const saveEdit = async () => {
    if (!editName.trim()) return;
    const updated = await api.updateColumn(column.id, { name: editName.trim(), color: editColor }) as Column;
    onColumnUpdated({ ...column, ...updated });
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${column.name}" and all its tickets?`)) return;
    await api.deleteColumn(column.id);
    onColumnDeleted(column.id);
    setMenuOpen(false);
  };

  return (
    <div style={{
      width: 260,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      maxHeight: '100%',
      borderRadius: 'var(--radius-lg)',
      background: 'var(--bg2)',
      border: `1px solid ${isOver ? column.color : 'var(--border)'}`,
      transition: 'border-color 0.15s, box-shadow 0.15s',
      boxShadow: isOver ? `0 0 0 2px ${column.color}33` : 'none',
    }}>
      {/* Column header */}
      <div style={{ padding: '12px 12px 10px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {editing ? (
          <div>
            <input
              autoFocus
              value={editName}
              onChange={e => setEditName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditing(false); }}
              style={{ marginBottom: 8 }}
            />
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
              {COLORS.map(c => (
                <button key={c} onClick={() => setEditColor(c)} style={{ width: 20, height: 20, borderRadius: '50%', background: c, border: editColor === c ? '2px solid var(--text)' : '2px solid transparent', padding: 0 }} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-primary btn-sm" onClick={saveEdit}><Check size={12} /> Save</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}><X size={12} /></button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: column.color, flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', flex: 1, letterSpacing: '-0.01em' }}>{column.name}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text3)', fontFamily: 'var(--font-mono)', background: 'var(--surface)', padding: '1px 6px', borderRadius: 100 }}>{column.tickets.length}</span>
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{ padding: 4, borderRadius: 'var(--radius-sm)', color: 'var(--text3)', transition: 'all 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <MoreHorizontal size={14} />
              </button>
              {menuOpen && (
                <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 4, zIndex: 50, minWidth: 140, boxShadow: 'var(--shadow)' }}>
                  <button onClick={() => { setEditing(true); setMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', width: '100%', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text2)', transition: 'all 0.1s' }} onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface2)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <Edit2 size={13} /> Rename
                  </button>
                  <button onClick={handleDelete} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', width: '100%', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--urgent)', transition: 'all 0.1s' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,68,68,0.1)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <Trash2 size={13} /> Delete column
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tickets */}
      <div ref={setNodeRef} style={{ flex: 1, overflowY: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 40 }}>
        <SortableContext items={column.tickets.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {column.tickets.map(ticket => (
            <SortableTicket key={ticket.id} ticket={ticket} onClick={onTicketClick} />
          ))}
        </SortableContext>

        {isAddingTicket && (
          <QuickAddTicket
            columnId={column.id}
            boardId={boardId}
            onCreated={onTicketCreated}
            onCancel={onCancelAdd}
          />
        )}
      </div>

      {/* Add ticket button */}
      {!isAddingTicket && (
        <div style={{ padding: '8px', flexShrink: 0 }}>
          <button
            onClick={onStartAdd}
            style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--text3)', border: 'none', background: 'transparent', transition: 'all 0.15s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; (e.currentTarget as HTMLElement).style.color = 'var(--text2)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text3)'; }}
          >
            <Plus size={13} /> Add ticket
          </button>
        </div>
      )}
    </div>
  );
}
