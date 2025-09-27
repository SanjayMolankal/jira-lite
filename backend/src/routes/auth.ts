import express from 'express';
import { createUser, verifyUser } from '../auth';
import { query } from '../db';

const router = express.Router();

// register (simple)
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, orgName } = req.body;
    // create org
    const orgRes = await query('INSERT INTO organizations(name, created_at) VALUES($1, now()) RETURNING id', [orgName || 'Default']);
    const orgId = orgRes.rows[0].id;
    const user = await createUser(username, email, password);
    await query('UPDATE users SET org_id=$1 WHERE id=$2', [orgId, user.id]);
    res.json({ user });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// login
router.post('/login', async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;
    const ok = await verifyUser(usernameOrEmail, password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    res.json(ok);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;

