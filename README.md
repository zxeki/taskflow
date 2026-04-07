# TaskFlow

> Production-ready full-stack Kanban application built as a technical assessment submission.

A Trello-style task management application built with React, TypeScript, Node.js, Express, and SQLite.

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | React 18, TypeScript, Vite          |
| Drag & Drop  | @dnd-kit/core, @dnd-kit/sortable    |
| Backend      | Node.js, Express, TypeScript        |
| Database     | SQLite via better-sqlite3           |
| Styling      | Pure CSS with custom design system   |

---

## Features

### Core Functionality
- Kanban board with multiple columns (To Do → In Progress → In Review → Done)
- Drag & drop tickets between columns with persistent database updates
- Create, edit, and delete tickets via modal interface
- Create, rename, and delete columns for customizable workflows

### Ticket Features
- Title and description fields
- Priority levels (Urgent, High, Medium, Low) with color indicators
- Auto-generated assignee avatars based on initials
- Due dates with overdue and due-today indicators
- Tags for flexible categorization

### Board Features
- Multiple boards with tab switching in the header
- Live search across tickets (title, description, assignee, tags)
- Filters by priority and assignee
- Board settings (rename, edit description, delete board)
- Auto-seeded demo board on first launch

### Design
- Dark-mode-first UI with Syne (headings), DM Sans (body), and JetBrains Mono (metadata)
- Smooth animations for cards and modals
- Responsive Kanban layout with independent column scrolling
- Compact toolbar with live stats (total tickets, completed count)

---

## Prerequisites

- Node.js v20+ (recommended)
- npm v9+

> This project was developed and tested using Node.js v20.
> Other LTS versions (18+) may work but are not guaranteed.

> **Windows users:** `better-sqlite3` requires native compilation.
> Install Visual Studio Build Tools (Desktop development with C++) before running npm install.

---

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd taskflow

2. Install dependencies

npm install

cd server && npm install && cd ..

cd client && npm install && cd ..

3. Run in development mode

npm run dev

| Service  | URL                                                                  |
| -------- | -------------------------------------------------------------------- |
| Frontend | [http://localhost:5173](http://localhost:5173)                       |
| Backend  | [http://localhost:3001](http://localhost:3001)                       |
| Health   | [http://localhost:3001/api/health](http://localhost:3001/api/health) |

Build for production
npm run build --workspace=client
npm run start --workspace=server

Project Structure
taskflow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BoardView.tsx
│   │   │   ├── ColumnCard.tsx
│   │   │   ├── SortableTicket.tsx
│   │   │   ├── TicketCard.tsx
│   │   │   ├── TicketModal.tsx
│   │   │   ├── QuickAddTicket.tsx
│   │   │   └── BoardSettings.tsx
│   │   ├── lib/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── index.css
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── db.ts
│   │   └── routes/
│   │       ├── boards.ts
│   │       ├── columns.ts
│   │       └── tickets.ts
│
├── taskflow.db
├── package.json
└── README.md

API Reference
Boards
| Method | Endpoint        |
| ------ | --------------- |
| GET    | /api/boards     |
| GET    | /api/boards/:id |
| POST   | /api/boards     |
| PATCH  | /api/boards/:id |
| DELETE | /api/boards/:id |
Columns
| Method | Endpoint             |
| ------ | -------------------- |
| POST   | /api/columns         |
| PATCH  | /api/columns/:id     |
| POST   | /api/columns/reorder |
| DELETE | /api/columns/:id     |
Tickets
| Method | Endpoint             |
| ------ | -------------------- |
| POST   | /api/tickets         |
| PATCH  | /api/tickets/:id     |
| POST   | /api/tickets/move    |
| POST   | /api/tickets/reorder |
| DELETE | /api/tickets/:id     |


.gitignore
node_modules/
dist/
taskflow.db
*.db-shm
*.db-wal
.env