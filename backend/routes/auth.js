import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nextId, User } from '../db.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = '7d';

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    school: user.school,
    address: user.address,
    studentImage: user.studentImage,
    alBatchYear: user.alBatchYear,
    role: user.role,
    approved: user.approved,
    emailVerified: !!user.emailVerified
  };
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

router.post('/signup', async (req, res) => {
  const { name, email, password, phoneNumber, school, address, studentImage, alBatchYear } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  try {
    const existing = await User.findOne({ email: String(email).trim() }).lean();
    if (existing) {
      return res.status(400).json({ error: 'That email is already registered.' });
    }

    const user = await User.create({
      id: await nextId('users'),
      name: String(name).trim().slice(0, 200),
      email: String(email).trim(),
      passwordHash: bcrypt.hashSync(password, 10),
      phoneNumber: phoneNumber ? String(phoneNumber).trim() : null,
      school: school ? String(school).trim() : null,
      address: address ? String(address).trim() : null,
      studentImage: studentImage ? String(studentImage).trim() : null,
      alBatchYear: alBatchYear ? String(alBatchYear).trim() : null,
      role: 'student',
      approved: false,
      emailVerified: false,
      createdAt: new Date().toISOString()
    });

    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(400).json({ error: 'That email is already registered.' });
    }
    console.error('Auth signup error:', err);
    res.status(500).json({ error: 'Could not create account.' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Auth login error:', err);
    res.status(500).json({ error: 'Could not log in.' });
  }
});

router.get('/me', async (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token.' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findOne({ id: payload.id }).lean();
    if (!user) return res.status(401).json({ error: 'Session invalid.' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

export default router;
