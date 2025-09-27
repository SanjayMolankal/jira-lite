import express from 'express';
import { query } from '../db';
import { authMiddleware } from '../auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
router.use(authMiddleware);

// list issues for project
router.get('/project/:projectId', async (req, res) => {
  const { projectId } = req.params;
  const r = await query('SELECT * FROM issues WHERE project_id=$1 ORDER BY created_at', [projectId]);
  res.json(r.rows);
});

// create issue
router.post('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, type, priority, assignee_id } = req.body;
    // generate key like PROJ-<short uuid>
    const key = `${projectId.slice(0,4).toUpperCase()}-${Math.floor(Math.random()*10000)}`;
    const reporter = (req as any).user.userId;
    const r = await query(
      `INSERT INTO issues(project_id, key, title, description, type, priority, assignee_id, reporter_id, created_at, updated_at)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8, now(), now()) RETURNING *`,
      [projectId, key, title, description, type||'task', priority||'P3', assignee_id || null, reporter]
    );
    res.json(r.rows[0]);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// update issue (partial)
router.patch('/:issueId', async (req, res) => {
  try {
    const { issueId } = req.params;
    const fields = req.body;
    const allowed = ['title','description','status','assignee_id','priority'];
    const sets: string[] = [];
    const vals: any[] = [];
    let i = 1;
    for (const k of Object.keys(fields)) {
      if (!allowed.includes(k)) continue;
      sets.push(`${k}=$${i++}`);
      vals.push(fields[k]);
    }
    if (sets.length === 0) return res.status(400).json({ message: 'No valid fields' });
    vals.push(issueId);
    const q = `UPDATE issues SET ${sets.join(',')}, updated_at=now() WHERE id=$${i} RETURNING *`;
    const r = await query(q, vals);
    res.json(r.rows[0]);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

