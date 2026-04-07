import { useState, useEffect, useCallback } from 'react';
import {
  DndContext, DragOverlay, closestCorners, PointerSensor,
  useSensor, useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Search, Plus, Settings } from 'lucide-react';
import { api } from '../lib/api';
import type { Board, Column, Ticket, Priority } from '../types';
import { ColumnCard } from './ColumnCard';
import { TicketCard } from './TicketCard';
import { TicketModal } from './TicketModal';
import { BoardSettings } from './BoardSettings';

interface BoardViewProps { boardId: string; }

export function BoardView({ boardId }: BoardViewProps) {
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState<Priority | ''>('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [addingToColumn, setAddingToColumn] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // DnD state
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [_overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const load = useCallback(async () => {
    const data = await api.getBoard(boardId);
    setBoard(data);
    setLoading(false);
  }, [boardId]);

  useEffect(() => { load(); }, [load]);

  // Derive all assignees for filter
  const allAssignees = board
    ? [...new Set(board.columns.flatMap(c => c.tickets.map(t => t.assignee)).filter(Boolean))]
    : [];

  const filteredBoard = board ? {
    ...board,
    columns: board.columns.map(col => ({
      ...col,
      tickets: col.tickets.filter(t => {
        if (search && !t.title.toLowerCase().includes(search.toLowerCase()) &&
            !t.description.toLowerCase().includes(search.toLowerCase()) &&
            !t.assignee.toLowerCase().includes(search.toLowerCase()) &&
            !t.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))) return false;
        if (filterPriority && t.priority !== filterPriority) return false;
        if (filterAssignee && t.assignee !== filterAssignee) return false;
        return true;
      }),
    })),
  } : null;

  // --- DnD handlers ---
  const handleDragStart = (e: DragStartEvent) => {
    const ticketId = e.active.id as string;
    const ticket = board?.columns.flatMap(c => c.tickets).find(t => t.id === ticketId);
    if (ticket) setActiveTicket(ticket);
  };

  const handleDragOver = (_e: DragOverEvent) => {
    // reserved for future drop highlighting
  };

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveTicket(null);
    setOverId(null);
    if (!over || !board) return;

    const ticketId = active.id as string;
    const overId = over.id as string;

    // Find source column
    const srcCol = board.columns.find(c => c.tickets.some(t => t.id === ticketId));
    if (!srcCol) return;

    // Determine destination column: either a column id or a ticket id
    const dstCol = board.columns.find(c => c.id === overId)
      ?? board.columns.find(c => c.tickets.some(t => t.id === overId));
    if (!dstCol) return;

    if (srcCol.id === dstCol.id) {
      // Reorder within same column
      const oldIdx = srcCol.tickets.findIndex(t => t.id === ticketId);
      const newIdx = dstCol.tickets.findIndex(t => t.id === overId);
      if (oldIdx === newIdx) return;
      const reordered = arrayMove(srcCol.tickets, oldIdx, newIdx < 0 ? srcCol.tickets.length - 1 : newIdx);
      setBoard(prev => prev ? {
        ...prev,
        columns: prev.columns.map(c => c.id === srcCol.id ? { ...c, tickets: reordered } : c),
      } : prev);
      await api.reorderTickets(reordered.map(t => t.id), srcCol.id);
    } else {
      // Move to different column
      const ticket = srcCol.tickets.find(t => t.id === ticketId)!;
      const overIdx = dstCol.tickets.findIndex(t => t.id === overId);
      const newPos = overIdx < 0 ? dstCol.tickets.length : overIdx;
      setBoard(prev => {
        if (!prev) return prev;
        const newTicket = { ...ticket, column_id: dstCol.id };
        return {
          ...prev,
          columns: prev.columns.map(c => {
            if (c.id === srcCol.id) return { ...c, tickets: c.tickets.filter(t => t.id !== ticketId) };
            if (c.id === dstCol.id) {
              const ts = [...c.tickets];
              ts.splice(newPos, 0, newTicket);
              return { ...c, tickets: ts };
            }
            return c;
          }),
        };
      });
      await api.moveTicket(ticketId, dstCol.id, newPos);
    }
  };

  // --- CRUD callbacks ---
  const onTicketCreated = (ticket: Ticket) => {
    setBoard(prev => prev ? {
      ...prev,
      columns: prev.columns.map(c =>
        c.id === ticket.column_id ? { ...c, tickets: [...c.tickets, ticket] } : c
      ),
    } : prev);
    setAddingToColumn(null);
  };

  const onTicketUpdated = (ticket: Ticket) => {
    setBoard(prev => prev ? {
      ...prev,
      columns: prev.columns.map(c => ({
        ...c,
        tickets: c.tickets.map(t => t.id === ticket.id ? ticket : t),
      })),
    } : prev);
    setEditingTicket(null);
  };

  const onTicketDeleted = (ticketId: string) => {
    setBoard(prev => prev ? {
      ...prev,
      columns: prev.columns.map(c => ({ ...c, tickets: c.tickets.filter(t => t.id !== ticketId) })),
    } : prev);
    setEditingTicket(null);
  };

  const onColumnCreated = (col: Column) => {
    setBoard(prev => prev ? { ...prev, columns: [...prev.columns, { ...col, tickets: [] }] } : prev);
  };

  const onColumnUpdated = (col: Column) => {
    setBoard(prev => prev ? {
      ...prev,
      columns: prev.columns.map(c => c.id === col.id ? { ...c, ...col } : c),
    } : prev);
  };

  const onColumnDeleted = (colId: string) => {
    setBoard(prev => prev ? { ...prev, columns: prev.columns.filter(c => c.id !== colId) } : prev);
  };

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'var(--text3)' }}>Loading board...</div>;
  if (!board || !filteredBoard) return null;

  const totalTickets = board.columns.reduce((s, c) => s + c.tickets.length, 0);
  const doneCol = board.columns.find(c => c.name.toLowerCase() === 'done');
  const doneCount = doneCol?.tickets.length ?? 0;

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Toolbar */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 20px', borderBottom:'1px solid var(--border)', background:'var(--bg2)', flexShrink:0, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <h1 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1.1rem', letterSpacing:'-0.02em' }}>{board.name}</h1>
          {board.description && <p style={{ fontSize:'0.8rem', color:'var(--text3)', marginTop:1 }}>{board.description}</p>}
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:12, fontSize:'0.78rem', color:'var(--text3)', fontFamily:'var(--font-mono)' }}>
          <span>{totalTickets} tickets</span>
          {doneCount > 0 && <span style={{ color:'var(--accent)' }}>{doneCount} done</span>}
        </div>

        {/* Search */}
        <div style={{ position:'relative', width:200 }}>
          <Search size={14} style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ paddingLeft:30, width:'100%' }} />
        </div>

        {/* Filters */}
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value as Priority | '')} style={{ width:130 }}>
          <option value="">All priorities</option>
          <option value="urgent">🔴 Urgent</option>
          <option value="high">🟠 High</option>
          <option value="medium">🔵 Medium</option>
          <option value="low">⚪ Low</option>
        </select>

        {allAssignees.length > 0 && (
          <select value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)} style={{ width:130 }}>
            <option value="">All assignees</option>
            {allAssignees.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        )}

        <button className="btn btn-ghost btn-sm" onClick={() => setShowSettings(true)} title="Board settings">
          <Settings size={14} />
        </button>
      </div>

      {/* Kanban board */}
      <div style={{ flex:1, overflowX:'auto', overflowY:'hidden', padding:'16px 20px', display:'flex', gap:14, alignItems:'flex-start' }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {filteredBoard.columns.map(col => (
            <ColumnCard
              key={col.id}
              column={col}
              isAddingTicket={addingToColumn === col.id}
              boardId={boardId}
              onStartAdd={() => setAddingToColumn(col.id)}
              onCancelAdd={() => setAddingToColumn(null)}
              onTicketCreated={onTicketCreated}
              onTicketClick={setEditingTicket}
              onColumnUpdated={onColumnUpdated}
              onColumnDeleted={onColumnDeleted}
            />
          ))}

          <DragOverlay>
            {activeTicket && <TicketCard ticket={activeTicket} isDragging onClick={() => {}} />}
          </DragOverlay>
        </DndContext>

        {/* Add column button */}
        <button
          onClick={async () => {
            const name = prompt('Column name:');
            if (!name?.trim()) return;
            const col = await api.createColumn({ board_id: boardId, name: name.trim() }) as Column;
            onColumnCreated(col);
          }}
          style={{ flexShrink:0, width:260, padding:'12px 16px', borderRadius:'var(--radius)', border:'1.5px dashed var(--border)', color:'var(--text3)', fontSize:'0.85rem', display:'flex', alignItems:'center', gap:8, transition:'all 0.15s', marginTop:0, alignSelf:'flex-start' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)'; (e.currentTarget as HTMLElement).style.color = 'var(--text2)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text3)'; }}
        >
          <Plus size={14} /> Add column
        </button>
      </div>

      {/* Modals */}
      {editingTicket && (
        <TicketModal
          ticket={editingTicket}
          columns={board.columns}
          onClose={() => setEditingTicket(null)}
          onUpdated={onTicketUpdated}
          onDeleted={onTicketDeleted}
        />
      )}
      {showSettings && (
        <BoardSettings
          board={board}
          onClose={() => setShowSettings(false)}
          onUpdated={(b) => setBoard(prev => prev ? { ...prev, ...b } : prev)}
          onDeleted={() => window.location.reload()}
        />
      )}
    </div>
  );
}
