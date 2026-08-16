import jwt from 'jsonwebtoken';
import { User } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token.' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    if (!req.user) {
      console.log('No user in request');
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    console.log('Checking admin status for user:', req.user);
    const user = await User.findOne({ id: req.user.id }).lean();
    console.log('Found user:', user);
    
    if (!user || user.role !== 'admin') {
      console.log('User is not admin. User exists:', !!user, 'Role:', user?.role);
      return res.status(403).json({ error: 'Admin access only.' });
    }

    console.log('User is admin, proceeding');
    next();
  } catch (err) {
    console.error('Error checking admin status:', err);
    res.status(500).json({ error: 'Could not verify admin status.' });
  }
}
