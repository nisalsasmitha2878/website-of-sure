import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { nextId, Video } from '../db.js';

const router = Router();

function toVideo(video) {
  return {
    id: video.id,
    category: video.category,
    lessonLabel: video.lessonLabel,
    title: video.title,
    duration: video.duration,
    embedUrl: video.embedUrl,
    order: video.order,
    requiresLogin: video.requiresLogin
  };
}

function buildEmbedUrl(url) {
  if (!url) return null;
  const normalized = url.trim();
  const ytIdMatch = normalized.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytIdMatch && ytIdMatch[1]) {
    return `https://www.youtube.com/embed/${ytIdMatch[1]}`;
  }
  const shortMatch = normalized.match(/^[A-Za-z0-9_-]{11}$/);
  if (shortMatch) {
    return `https://www.youtube.com/embed/${shortMatch[0]}`;
  }
  return null;
}

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const videos = await Video.find(filter).sort(category ? { order: 1 } : { category: 1, order: 1 }).lean();
    res.json({ videos: videos.map(toVideo) });
  } catch (err) {
    res.status(500).json({ error: 'Could not load videos.' });
  }
});

router.get('/admin', requireAuth, requireAdmin, async (req, res) => {
  try {
    const videos = await Video.find({}).lean();
    res.json({ videos: videos.map(toVideo) });
  } catch (err) {
    res.status(500).json({ error: 'Could not load videos.' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { category, lessonLabel, title, duration, url, requiresLogin } = req.body || {};
  if (!id) return res.status(400).json({ error: 'Video ID is required.' });

  try {
    const video = await Video.findOne({ id: Number(id) });
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    if (category) video.category = category;
    if (lessonLabel) video.lessonLabel = lessonLabel;
    if (title) video.title = title;
    if (typeof duration === 'string') video.duration = duration;
    if (url) {
      const embedUrl = buildEmbedUrl(url);
      if (!embedUrl) return res.status(400).json({ error: 'Invalid YouTube URL.' });
      video.embedUrl = embedUrl;
    }
    if (typeof requiresLogin === 'boolean') video.requiresLogin = requiresLogin;

    await video.save();
    res.json({ video: toVideo(video) });
  } catch (err) {
    res.status(500).json({ error: 'Could not update video.' });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: 'Video ID is required.' });

  try {
    const result = await Video.deleteOne({ id: Number(id) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Video not found.' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete video.' });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { category, lessonLabel, title, duration, url, requiresLogin } = req.body || {};
  if (!category || !lessonLabel || !title || !url) {
    return res.status(400).json({ error: 'Category, lesson label, title, and YouTube URL are required.' });
  }

  const embedUrl = buildEmbedUrl(url);
  if (!embedUrl) {
    return res.status(400).json({ error: 'Invalid YouTube URL.' });
  }

  try {
    const last = await Video.findOne({}).sort({ order: -1 }).lean();
    const id = await nextId('videos');
    const newVideo = await Video.create({
      id,
      category,
      lessonLabel,
      title,
      duration: duration || '',
      embedUrl,
      order: last ? last.order + 1 : 1,
      requiresLogin: typeof requiresLogin === 'boolean' ? requiresLogin : true
    });
    res.json({ video: toVideo(newVideo) });
  } catch (err) {
    console.error('Could not save video:', err);
    res.status(500).json({ error: 'Could not save video.' });
  }
});

export default router;
