import { Router } from 'express';
import { getDb } from '../db.js';

const router = Router();

// GET all boards
router.get('/', (_req, res) => {
  const db = getDb();
  const boards = db.prepare('SELECT * FROM boards ORDER BY created_at DESC').all();
  res.json(boards);
});

// GET single board with columns and tickets
router.get('/:id', (req, res) => {
  const db = getDb();
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'Board not found' });

  const columns = db.prepare('SELECT * FROM columns WHERE board_id = ? ORDER BY position').all(req.params.id);
  const tickets = db.prepare('SELECT * FROM tickets WHERE board_id = ? ORDER BY position').all(req.params.id);

  const columnsWithTickets = columns.map((col: any) => ({
    ...col,
    tickets: tickets
      .filter((t: any) => t.column_id === col.id)
      .map((t: any) => ({ ...t, tags: JSON.parse(t.tags || '[]') })),
  }));

  res.json({ ...board, columns: columnsWithTickets });
});

// POST create board
router.post('/', (req, res) => {
  const db = getDb();
  const { name, description = '' } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO boards (id, name, description) VALUES (?, ?, ?)').run(id, name.trim(), description);

  // Create default columns
  const defaultCols = [
    { name: 'To Do', color: '#8b5cf6', pos: 0 },
    { name: 'In Progress', color: '#f59e0b', pos: 1 },
    { name: 'Done', color: '#10b981', pos: 2 },
  ];
  for (const col of defaultCols) {
    db.prepare('INSERT INTO columns (id, board_id, name, color, position) VALUES (?, ?, ?, ?, ?)').run(
      crypto.randomUUID(), id, col.name, col.color, col.pos
    );
  }

  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(id);
  res.status(201).json(board);
});

// PATCH update board
router.patch('/:id', (req, res) => {
  const db = getDb();
  const { name, description } = req.body;
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'Board not found' });

  db.prepare('UPDATE boards SET name = ?, description = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
    name ?? (board as any).name,
    description ?? (board as any).description,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id));
});

// DELETE board
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM boards WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

export default router;
