import { Router } from 'express';
import { User } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

function toAdminUser(user) {
  return {
    uid: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    school: user.school,
    address: user.address,
    studentImage: user.studentImage,
    alBatchYear: user.alBatchYear,
    role: user.role,
    approved: user.approved,
    emailVerified: user.emailVerified || false,
    createdAt: user.createdAt
  };
}

router.get('/pending-users', async (req, res) => {
  try {
    const users = await User.find({
      role: { $ne: 'admin' },
      $or: [{ approved: false }, { emailVerified: false }]
    }).lean();
    res.json({
      users: users.map((user) => ({
        uid: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        school: user.school,
        address: user.address,
        studentImage: user.studentImage,
        alBatchYear: user.alBatchYear,
        role: user.role,
        approved: user.approved,
        emailVerified: user.emailVerified || false,
        createdAt: user.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load pending users.' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).lean();
    res.json({ users: users.map(toAdminUser) });
  } catch (err) {
    res.status(500).json({ error: 'Could not load users.' });
  }
});

router.put('/users/:uid', async (req, res) => {
  const { uid } = req.params;
  const { name, email, approved, emailVerified } = req.body || {};
  if (!uid) return res.status(400).json({ error: 'uid is required.' });

  try {
    const user = await User.findOne({ id: Number(uid) });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (typeof email === 'string' && email.trim()) {
      const existing = await User.findOne({ email: email.trim(), id: { $ne: user.id } }).lean();
      if (existing) {
        return res.status(400).json({ error: 'Email is already in use.' });
      }
      user.email = email.trim();
    }
    if (typeof name === 'string') user.name = name.trim();
    if (typeof approved === 'boolean') user.approved = approved;
    if (typeof emailVerified === 'boolean') user.emailVerified = emailVerified;

    await user.save();
    res.json({
      ok: true,
      user: {
        uid: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        school: user.school,
        address: user.address,
        studentImage: user.studentImage,
        alBatchYear: user.alBatchYear,
        role: user.role,
        approved: user.approved,
        emailVerified: user.emailVerified || false,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not update user.' });
  }
});

router.delete('/users/:uid', async (req, res) => {
  const { uid } = req.params;
  if (!uid) return res.status(400).json({ error: 'uid is required.' });

  try {
    const result = await User.deleteOne({ id: Number(uid) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'User not found.' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete user.' });
  }
});

router.post('/approve', async (req, res) => {
  const { uid } = req.body || {};
  if (!uid) return res.status(400).json({ error: 'uid is required.' });

  try {
    const user = await User.findOne({ id: Number(uid) });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.approved = true;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not approve user.' });
  }
});

router.post('/verify-email', async (req, res) => {
  const { uid } = req.body || {};
  if (!uid) return res.status(400).json({ error: 'uid is required.' });

  try {
    const user = await User.findOne({ id: Number(uid) });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.emailVerified = true;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not verify email.' });
  }
});

router.post('/revoke', async (req, res) => {
  const { uid } = req.body || {};
  if (!uid) return res.status(400).json({ error: 'uid is required.' });

  try {
    const user = await User.findOne({ id: Number(uid) });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.approved = false;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not revoke user.' });
  }
});

export default router;
