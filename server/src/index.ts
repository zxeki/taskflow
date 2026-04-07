import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import boardRouter from './routes/boards.js';
import columnRouter from './routes/columns.js';
import ticketRouter from './routes/tickets.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

initDb();

app.use('/api/boards', boardRouter);
app.use('/api/columns', columnRouter);
app.use('/api/tickets', ticketRouter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`🚀 TaskFlow server running on http://localhost:${PORT}`);
});
