import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import issueRoutes from './routes/issues';
import { pool } from './db';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/issues', issueRoutes);

// health
app.get('/health', (req,res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;

async function runMigrations() {
  const migrationFile = path.join(__dirname, 'migrations', '001_init.sql');
  if (fs.existsSync(migrationFile)) {
    const sql = fs.readFileSync(migrationFile, 'utf-8');
    try {
      await pool.query(sql);
      console.log('Migrations applied');
    } catch (e) {
      console.error('Migration error', e);
    }
  }
}

app.listen(PORT, async () => {
  console.log(`Server listening on ${PORT}`);
  await runMigrations();
});

