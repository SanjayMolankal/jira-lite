import express from 'express';
import { query } from '../db';
import { authMiddleware } from '../auth';
const router = express.Router();

router.use(authMiddleware);

// create project
router.post('/', async (req, res) => {
  try {
    const { name, key, description } = req.body;
    const orgRes = await query('SELECT id FROM organizations LIMIT 1');
    const orgId = orgRes.rows[0].id;
    const creatorId = (req as any).user.userId;
    const r = await query(
      'INSERT INTO projects(org_id, key, name, description, created_by, created_at) VALUES($1,$2,$3,$4,$5,now()) RETURNING *',
      [orgId, key, name, description, creatorId]
    );
    res.json(r.rows[0]);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// list projects
router.get('/', async (req, res) => {
  try {
    const r = await query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

