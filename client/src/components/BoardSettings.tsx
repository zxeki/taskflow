import { useState } from 'react';
import { X, Trash2, Save } from 'lucide-react';
import { api } from '../lib/api';
import type { Board } from '../types';

interface BoardSettingsProps {
  board: Board;
  onClose: () => void;
  onUpdated: (b: Partial<Board>) => void;
  onDeleted: () => void;
}

export function BoardSettings({ board, onClose, onUpdated, onDeleted }: BoardSettingsProps) {
  const [name, setName] = useState(board.name);
  const [description, setDescription] = useState(board.description);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const updated = await api.updateBoard(board.id, { name: name.trim(), description });
      onUpdated(updated as Partial<Board>);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${board.name}" and all its data? This cannot be undone.`)) return;
    await api.deleteBoard(board.id);
    onDeleted();
  };

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, backdropFilter:'blur(4px)' }}>
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', width:'100%', maxWidth:440, animation:'slideIn 0.2s ease', boxShadow:'var(--shadow)' }}>
        <div style={{ display:'flex', alignItems:'center', padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
          <span style={{ flex:1, fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.95rem' }}>Board Settings</span>
          <button onClick={onClose} style={{ padding:6, borderRadius:'var(--radius-sm)', color:'var(--text3)' }} onMouseEnter={e => (e.currentTarget.style.background='var(--surface)')} onMouseLeave={e => (e.currentTarget.style.background='transparent')}><X size={16} /></button>
        </div>
        <div style={{ padding:20, display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Board Name</label>
            <input value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text3)', marginBottom:6, fontFamily:'var(--font-mono)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description..." style={{ minHeight:80 }} />
          </div>
          <div style={{ padding:'14px', borderRadius:'var(--radius)', background:'rgba(255,68,68,0.06)', border:'1px solid rgba(255,68,68,0.2)' }}>
            <p style={{ fontSize:'0.82rem', color:'var(--text2)', marginBottom:10 }}>Deleting this board will permanently remove all columns and tickets.</p>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={13} /> Delete Board</button>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, padding:'14px 20px', borderTop:'1px solid var(--border)', justifyContent:'flex-end' }}>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving || !name.trim()}><Save size={13} /> {saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}
