import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Counter from './models/Counter.js';
import User from './models/User.js';
import Video from './models/Video.js';
import Enrollment from './models/Enrollment.js';

const SAMPLE_VIDEOS = [
  {
    category: 'theory',
    lessonLabel: 'LESSON 12 • PYTHON',
    title: 'Loops & Real Project: Student Mark Sheet in Python',
    duration: '18:42',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_1',
    order: 1,
    requiresLogin: true
  },
  {
    category: 'practical',
    lessonLabel: 'PRACTICAL 04',
    title: 'Building a Database Table in MS Access',
    duration: '22:10',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_2',
    order: 1,
    requiresLogin: true
  },
  {
    category: 'paper',
    lessonLabel: '2025 PAST PAPER',
    title: '2025 A/L ICT Paper Discussion — Part 1',
    duration: '31:05',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_3',
    order: 1,
    requiresLogin: false
  }
];

const globalCache = globalThis;

if (!globalCache._mongoose) {
  globalCache._mongoose = { conn: null, promise: null, seeded: false };
}

const cache = globalCache._mongoose;

export async function nextId(name) {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return counter.seq;
}

async function syncCounter(name, Model) {
  const last = await Model.findOne({}).sort({ id: -1 }).select('id').lean();
  const maxId = last?.id || 0;
  await Counter.findByIdAndUpdate(
    name,
    { $max: { seq: maxId } },
    { upsert: true }
  );
}

async function seedIfEmpty() {
  if (cache.seeded) return;

  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const adminId = await nextId('users');
      await User.create({
        id: adminId,
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash: bcrypt.hashSync('admin123', 10),
        role: 'admin',
        approved: true,
        emailVerified: true,
        createdAt: new Date().toISOString()
      });
    }

    const videoCount = await Video.countDocuments();
    if (videoCount === 0) {
      for (const video of SAMPLE_VIDEOS) {
        const id = await nextId('videos');
        await Video.create({ id, ...video });
      }
    } else {
      await Video.updateMany(
        { requiresLogin: { $exists: false } },
        { $set: { requiresLogin: true } }
      );
    }

    await syncCounter('users', User);
    await syncCounter('videos', Video);
    await syncCounter('enrollments', Enrollment);
  } catch (err) {
    if (err?.code !== 11000) throw err;
  }

  cache.seeded = true;
}

export async function connectDB() {
  if (cache.conn) {
    await seedIfEmpty();
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set.');
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    cache.conn = null;
    throw err;
  }
  await seedIfEmpty();
  return cache.conn;
}

export { User, Video, Enrollment };
