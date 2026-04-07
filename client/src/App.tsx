import { useState, useEffect } from 'react';
import { api } from './lib/api';
import { BoardView } from './components/BoardView';
import type { Board } from './types';
import './index.css';

export default function App() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    api.getBoards().then(b => {
      setBoards(b);
      if (b.length > 0) setActiveBoardId(b[0].id);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const board = await api.createBoard({ name: newName.trim() }) as Board;
    setBoards(prev => [board, ...prev]);
    setActiveBoardId(board.id);
    setNewName(''); setCreating(false);
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:16 }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ width:32, height:32, border:'2px solid var(--border)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <span style={{ color:'var(--text3)', fontFamily:'var(--font-mono)', fontSize:'0.8rem' }}>loading taskflow...</span>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>
      <header style={{ display:'flex', alignItems:'center', gap:12, padding:'0 20px', height:52, borderBottom:'1px solid var(--border)', background:'var(--bg2)', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginRight:8 }}>
          <div style={{ width:26, height:26, background:'var(--accent)', borderRadius:6, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--accent-fg)', fontFamily:'var(--font-display)' }}>TF</span>
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', letterSpacing:'-0.02em' }}>TaskFlow</span>
        </div>
        <div style={{ display:'flex', gap:4, flex:1, overflowX:'auto' }}>
          {boards.map(b => (
            <button key={b.id} onClick={() => setActiveBoardId(b.id)} style={{ padding:'4px 12px', borderRadius:'var(--radius-sm)', fontSize:'0.85rem', fontWeight: b.id === activeBoardId ? 600 : 400, background: b.id === activeBoardId ? 'var(--surface)' : 'transparent', color: b.id === activeBoardId ? 'var(--text)' : 'var(--text2)', border: b.id === activeBoardId ? '1px solid var(--border)' : '1px solid transparent', transition:'all 0.15s', whiteSpace:'nowrap' }}>
              {b.name}
            </button>
          ))}
        </div>
        {creating ? (
          <div style={{ display:'flex', gap:6 }}>
            <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => { if (e.key==='Enter') handleCreate(); if (e.key==='Escape') setCreating(false); }} placeholder="Board name..." style={{ width:160 }} />
            <button className="btn btn-primary btn-sm" onClick={handleCreate}>Create</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setCreating(false)}>Cancel</button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setCreating(true)}>+ New Board</button>
        )}
      </header>
      <main style={{ flex:1, overflow:'hidden' }}>
        {activeBoardId
          ? <BoardView key={activeBoardId} boardId={activeBoardId} />
          : <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'var(--text3)' }}>Create a board to get started</div>
        }
      </main>
    </div>
  );
}
