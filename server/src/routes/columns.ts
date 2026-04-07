import { Router } from 'express';
import { getDb } from '../db.js';

const router = Router();

// POST create column
router.post('/', (req, res) => {
  const db = getDb();
  const { board_id, name, color = '#6366f1' } = req.body;
  if (!board_id || !name?.trim()) return res.status(400).json({ error: 'board_id and name are required' });

  const maxPos = db.prepare('SELECT MAX(position) as m FROM columns WHERE board_id = ?').get(board_id) as any;
  const position = (maxPos?.m ?? -1) + 1;
  const id = crypto.randomUUID();

  db.prepare('INSERT INTO columns (id, board_id, name, color, position) VALUES (?, ?, ?, ?, ?)').run(
    id, board_id, name.trim(), color, position
  );

  res.status(201).json(db.prepare('SELECT * FROM columns WHERE id = ?').get(id));
});

// PATCH update column
router.patch('/:id', (req, res) => {
  const db = getDb();
  const col = db.prepare('SELECT * FROM columns WHERE id = ?').get(req.params.id) as any;
  if (!col) return res.status(404).json({ error: 'Column not found' });

  const { name, color } = req.body;
  db.prepare('UPDATE columns SET name = ?, color = ? WHERE id = ?').run(
    name ?? col.name, color ?? col.color, req.params.id
  );

  res.json(db.prepare('SELECT * FROM columns WHERE id = ?').get(req.params.id));
});

// POST reorder columns
router.post('/reorder', (req, res) => {
  const db = getDb();
  const { column_ids } = req.body as { column_ids: string[] };
  if (!Array.isArray(column_ids)) return res.status(400).json({ error: 'column_ids array required' });

  const update = db.prepare('UPDATE columns SET position = ? WHERE id = ?');
  const reorder = db.transaction(() => {
    column_ids.forEach((id, idx) => update.run(idx, id));
  });
  reorder();

  res.json({ ok: true });
});

// DELETE column
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM columns WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

export default router;
