import { useState } from 'react';
import { X, Trash2, Save, Plus } from 'lucide-react';
import { api } from '../lib/api';
import type { Ticket, Column, Priority } from '../types';

interface TicketModalProps {
  ticket: Ticket;
  columns: Column[];
  onClose: () => void;
  onUpdated: (t: Ticket) => void;
  onDeleted: (id: string) => void;
}

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];
const PRIORITY_LABELS: Record<Priority, string> = { urgent: '🔴 Urgent', high: '🟠 High', medium: '🔵 Medium', low: '⚪ Low' };

export function TicketModal({ ticket, columns, onClose, onUpdated, onDeleted }: TicketModalProps) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [priority, setPriority] = useState<Priority>(ticket.priority);
  const [assignee, setAssignee] = useState(ticket.assignee);
  const [dueDate, setDueDate] = useState(ticket.due_date);
  const [columnId, setColumnId] = useState(ticket.column_id);
  const [tags, setTags] = useState<string[]>(ticket.tags);
  const [newTag, setNewTag] = useState('');
  const [saving, setSaving] = useState(false);

  const isDirty =
    title !== ticket.title || description !== ticket.description ||
    priority !== ticket.priority || assignee !== ticket.assignee ||
    dueDate !== ticket.due_date || columnId !== ticket.column_id ||
    JSON.stringify(tags) !== JSON.stringify(ticket.tags);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const updated = await api.updateTicket(ticket.id, {
        title: title.trim(), description, priority, assignee, due_date: dueDate, tags, column_id: columnId,
      }) as Ticket;
      onUpdated(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this ticket?')) return;
    await api.deleteTicket(ticket.id);
    onDeleted(ticket.id);
  };

  const addTag = () => {
    const t = newTag.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !tags.includes(t)) { setTags([...tags, t]); }
    setNewTag('');
  };

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag));

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, backdropFilter:'blur(4px)' }}
    >
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', width:'100%', maxWidth:580, maxHeight:'90vh', overflow:'hidden', display:'flex', flexDirection:'column', animation:'slideIn 0.2s ease', boxShadow:'var(--shadow)' }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', padding:'16px 20px', borderBottom:'1px solid var(--border)', gap:12 }}>
          <div style={{ flex:1 }}>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', background:'transparent', border:'none', padding:0, boxShadow:'none', letterSpacing:'-0.01em' }}
              placeholder="Ticket title"
            />
          </div>
          <button onClick={onClose} style={{ padding:6, borderRadius:'var(--radius-sm)', color:'var(--text3)' }} onMouseEnter={e => (e.currentTarget.style.background='var(--surface)')} onMouseLeave={e => (e.currentTarget.style.background='transparent')}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            {/* Priority */}
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
              </select>
            </div>
            {/* Column */}
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Column</label>
              <select value={columnId} onChange={e => setColumnId(e.target.value)}>
                {columns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {/* Assignee */}
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Assignee</label>
              <input value={assignee} onChange={e => setAssignee(e.target.value)} placeholder="Name..." />
            </div>
            {/* Due date */}
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Due Date</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} style={{ colorScheme:'dark' }} />
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add more details..." style={{ minHeight:120 }} />
          </div>

          {/* Tags */}
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Tags</label>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
              {tags.map(tag => (
                <span key={tag} style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 8px', borderRadius:100, fontSize:'0.72rem', fontFamily:'var(--font-mono)', background:'var(--surface)', border:'1px solid var(--border)', color:'var(--text2)' }}>
                  {tag}
                  <button onClick={() => removeTag(tag)} style={{ lineHeight:1, color:'var(--text3)' }}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <input value={newTag} onChange={e => setNewTag(e.target.value)} onKeyDown={e => { if (e.key==='Enter') { e.preventDefault(); addTag(); } }} placeholder="Add tag..." style={{ flex:1 }} />
              <button className="btn btn-ghost btn-sm" onClick={addTag}><Plus size={13} /></button>
            </div>
          </div>

          {/* Meta */}
          <div style={{ marginTop:20, paddingTop:16, borderTop:'1px solid var(--border)', fontSize:'0.73rem', color:'var(--text3)', fontFamily:'var(--font-mono)', display:'flex', gap:16 }}>
            <span>Created {new Date(ticket.created_at).toLocaleDateString()}</span>
            {ticket.updated_at !== ticket.created_at && <span>Updated {new Date(ticket.updated_at).toLocaleDateString()}</span>}
            <span style={{ fontFamily:'var(--font-mono)', opacity:0.5 }}>#{ticket.id.slice(0,8)}</span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display:'flex', gap:8, padding:'14px 20px', borderTop:'1px solid var(--border)', justifyContent:'space-between' }}>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={13} /> Delete</button>
          <div style={{ display:'flex', gap:8 }}>
            <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving || !isDirty || !title.trim()}>
              <Save size={13} /> {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
