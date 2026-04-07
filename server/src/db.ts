import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, '../../taskflow.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function initDb(): void {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS boards (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS columns (
      id TEXT PRIMARY KEY,
      board_id TEXT NOT NULL,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#6366f1',
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      column_id TEXT NOT NULL,
      board_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      priority TEXT DEFAULT 'medium' CHECK(priority IN ('urgent','high','medium','low')),
      assignee TEXT DEFAULT '',
      due_date TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (column_id) REFERENCES columns(id) ON DELETE CASCADE,
      FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
    );
  `);

  // Seed default board if empty
  const count = db.prepare('SELECT COUNT(*) as c FROM boards').get() as { c: number };
  if (count.c === 0) {
    seedDefaultBoard(db);
  }
}

function seedDefaultBoard(db: Database.Database): void {
  const boardId = crypto.randomUUID();
  const colIds = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];

  db.prepare(`INSERT INTO boards (id, name, description) VALUES (?, ?, ?)`).run(
    boardId, 'My First Board', 'Welcome to TaskFlow! Start organizing your work.'
  );

  const columns = [
    { id: colIds[0], name: 'To Do', color: '#8b5cf6', pos: 0 },
    { id: colIds[1], name: 'In Progress', color: '#f59e0b', pos: 1 },
    { id: colIds[2], name: 'In Review', color: '#3b82f6', pos: 2 },
    { id: colIds[3], name: 'Done', color: '#10b981', pos: 3 },
  ];

  for (const col of columns) {
    db.prepare(`INSERT INTO columns (id, board_id, name, color, position) VALUES (?, ?, ?, ?, ?)`).run(
      col.id, boardId, col.name, col.color, col.pos
    );
  }

  const tickets = [
    { col: colIds[0], title: 'Set up project structure', desc: 'Initialize repo, install dependencies, configure tooling', priority: 'high', assignee: 'Alex', tags: '["setup","devops"]', pos: 0 },
    { col: colIds[0], title: 'Design system tokens', desc: 'Define color palette, typography scale, spacing system', priority: 'medium', assignee: 'Sam', tags: '["design"]', pos: 1 },
    { col: colIds[0], title: 'Write API documentation', desc: 'Document all REST endpoints with request/response examples', priority: 'low', assignee: '', tags: '["docs"]', pos: 2 },
    { col: colIds[1], title: 'Build authentication flow', desc: 'Implement login, signup, JWT refresh token rotation', priority: 'urgent', assignee: 'Alex', tags: '["auth","security"]', pos: 0 },
    { col: colIds[1], title: 'Dashboard analytics', desc: 'Charts for user activity, ticket velocity, team performance', priority: 'medium', assignee: 'Jordan', tags: '["analytics","frontend"]', pos: 1 },
    { col: colIds[2], title: 'Drag and drop implementation', desc: 'Cards should be draggable between columns and within columns', priority: 'high', assignee: 'Sam', tags: '["feature","ux"]', pos: 0 },
    { col: colIds[3], title: 'Project kickoff meeting', desc: 'Align on goals, timeline, and team responsibilities', priority: 'medium', assignee: 'Jordan', tags: '["planning"]', pos: 0 },
    { col: colIds[3], title: 'Tech stack decision', desc: 'Evaluated React + Vite + Node.js + SQLite', priority: 'high', assignee: 'Alex', tags: '["architecture"]', pos: 1 },
  ];

  for (const t of tickets) {
    db.prepare(`INSERT INTO tickets (id, column_id, board_id, title, description, priority, assignee, tags, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(crypto.randomUUID(), t.col, boardId, t.title, t.desc, t.priority, t.assignee, t.tags, t.pos);
  }

  console.log('✅ Seeded default board');
}
