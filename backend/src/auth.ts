import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Request, Response, NextFunction } from 'express';
import { query } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const SALT_ROUNDS = 10;

export async function createUser(username: string, email: string, password: string) {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  const res = await query(
    'INSERT INTO users(username, email, hashed_password, created_at) VALUES($1,$2,$3,now()) RETURNING id, username, email',
    [username, email, hash]
  );
  return res.rows[0];
}

export async function verifyUser(usernameOrEmail: string, password: string) {
  const res = await query('SELECT * FROM users WHERE username=$1 OR email=$1', [usernameOrEmail]);
  const user = res.rows[0];
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.hashed_password);
  if (!ok) return null;
  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '8h' });
  return { token, user: { id: user.id, username: user.username, email: user.email } };
}

export function authMiddleware(req: Request & { user?: any }, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Missing auth' });
  const [bearer, token] = header.split(' ');
  if (bearer !== 'Bearer' || !token) return res.status(401).json({ message: 'Invalid auth header' });
  try {
    const payload: any = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

