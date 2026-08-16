import { Router } from 'express';
import { Enrollment, nextId } from '../db.js';

const router = Router();

router.post('/', async (req, res) => {
  const { name, whatsapp, batch } = req.body || {};
  if (!name || !whatsapp) {
    return res.status(400).json({ error: 'Name and WhatsApp number are required.' });
  }

  try {
    const id = await nextId('enrollments');
    await Enrollment.create({
      id,
      name: String(name).slice(0, 200),
      whatsapp: String(whatsapp).slice(0, 40),
      batch: batch ? String(batch).slice(0, 200) : null,
      status: 'new',
      createdAt: new Date().toISOString()
    });
    res.status(201).json({ id });
  } catch (err) {
    res.status(500).json({ error: 'Could not save enrollment.' });
  }
});

export default router;
