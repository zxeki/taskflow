import { Router } from 'express';
import { getDb } from '../db.js';

const router = Router();

// POST create ticket
router.post('/', (req, res) => {
  const db = getDb();
  const { column_id, board_id, title, description = '', priority = 'medium', assignee = '', due_date = '', tags = [] } = req.body;
  if (!column_id || !board_id || !title?.trim()) return res.status(400).json({ error: 'column_id, board_id, and title are required' });

  const maxPos = db.prepare('SELECT MAX(position) as m FROM tickets WHERE column_id = ?').get(column_id) as any;
  const position = (maxPos?.m ?? -1) + 1;
  const id = crypto.randomUUID();

  db.prepare(`
    INSERT INTO tickets (id, column_id, board_id, title, description, priority, assignee, due_date, tags, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, column_id, board_id, title.trim(), description, priority, assignee, due_date, JSON.stringify(tags), position);

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(id) as any;
  res.status(201).json({ ...ticket, tags: JSON.parse(ticket.tags || '[]') });
});

// PATCH update ticket
router.patch('/:id', (req, res) => {
  const db = getDb();
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id) as any;
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  const { title, description, priority, assignee, due_date, tags, column_id } = req.body;

  db.prepare(`
    UPDATE tickets SET
      title = ?, description = ?, priority = ?, assignee = ?,
      due_date = ?, tags = ?, column_id = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    title ?? ticket.title,
    description ?? ticket.description,
    priority ?? ticket.priority,
    assignee ?? ticket.assignee,
    due_date ?? ticket.due_date,
    tags ? JSON.stringify(tags) : ticket.tags,
    column_id ?? ticket.column_id,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id) as any;
  res.json({ ...updated, tags: JSON.parse(updated.tags || '[]') });
});

// POST move ticket (change column + reorder)
router.post('/move', (req, res) => {
  const db = getDb();
  const { ticket_id, to_column_id, position } = req.body;

  if (!ticket_id || !to_column_id) return res.status(400).json({ error: 'ticket_id and to_column_id required' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticket_id) as any;
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  const move = db.transaction(() => {
    // Shift positions in destination column
    db.prepare('UPDATE tickets SET position = position + 1 WHERE column_id = ? AND position >= ?').run(to_column_id, position ?? 0);
    // Move ticket
    db.prepare('UPDATE tickets SET column_id = ?, position = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      to_column_id, position ?? 0, ticket_id
    );
    // Compact source column positions
    db.prepare(`
      UPDATE tickets SET position = (
        SELECT COUNT(*) FROM tickets t2
        WHERE t2.column_id = tickets.column_id AND t2.position < tickets.position
      ) WHERE column_id = ?
    `).run(ticket.column_id);
  });

  move();
  res.json({ ok: true });
});

// POST reorder within column
router.post('/reorder', (req, res) => {
  const db = getDb();
  const { ticket_ids, column_id } = req.body as { ticket_ids: string[]; column_id: string };
  if (!Array.isArray(ticket_ids)) return res.status(400).json({ error: 'ticket_ids required' });

  const update = db.prepare('UPDATE tickets SET position = ?, column_id = ? WHERE id = ?');
  const reorder = db.transaction(() => {
    ticket_ids.forEach((id, idx) => update.run(idx, column_id, id));
  });
  reorder();

  res.json({ ok: true });
});

// DELETE ticket
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

export default router;
