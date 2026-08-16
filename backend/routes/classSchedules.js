import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import ClassSchedule from '../models/ClassSchedule.js';

const router = express.Router();

// Get all class schedules (public)
router.get('/', async (req, res) => {
  try {
    const { batchYear } = req.query;
    const query = batchYear ? { batchYear } : {};
    const schedules = await ClassSchedule.find(query).sort({ batchYear: 1, createdAt: 1 });
    res.json({ schedules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get admin view of all schedules
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  try {
    const schedules = await ClassSchedule.find({}).sort({ batchYear: 1, createdAt: 1 });
    res.json({ schedules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new class schedule
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { batchYear, title, type, when, time, place, description } = req.body;

    console.log('Creating class with data:', { batchYear, title, type, when, time, place, description });

    if (!batchYear || !title || !type || !when || !time || !place) {
      console.log('Validation failed. Missing fields:', { batchYear, title, type, when, time, place });
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const schedule = new ClassSchedule({
      batchYear,
      title,
      type,
      when,
      time,
      place,
      description
    });

    await schedule.save();
    console.log('Class created successfully:', schedule);
    res.status(201).json({ schedule });
  } catch (err) {
    console.error('Error creating class:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update class schedule
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { batchYear, title, type, when, time, place, description } = req.body;
    const schedule = await ClassSchedule.findByIdAndUpdate(
      req.params.id,
      { batchYear, title, type, when, time, place, description },
      { new: true }
    );

    if (!schedule) {
      return res.status(404).json({ error: 'Class schedule not found' });
    }

    res.json({ schedule });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete class schedule
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const schedule = await ClassSchedule.findByIdAndDelete(req.params.id);

    if (!schedule) {
      return res.status(404).json({ error: 'Class schedule not found' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
