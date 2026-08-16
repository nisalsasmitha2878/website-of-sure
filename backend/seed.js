import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, nextId, User, Video } from './db.js';

const SAMPLE_VIDEOS = [
  {
    category: 'theory',
    order: 1,
    lessonLabel: 'LESSON 12 • PYTHON',
    title: 'Loops & Real Project: Student Mark Sheet in Python',
    duration: '18:42',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_1',
    requiresLogin: true
  },
  {
    category: 'practical',
    order: 1,
    lessonLabel: 'PRACTICAL 04',
    title: 'Building a Database Table in MS Access',
    duration: '22:10',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_2',
    requiresLogin: true
  },
  {
    category: 'paper',
    order: 1,
    lessonLabel: '2025 PAST PAPER',
    title: '2025 A/L ICT Paper Discussion — Part 1',
    duration: '31:05',
    embedUrl: 'https://www.youtube.com/embed/VIDEO_ID_3',
    requiresLogin: false
  }
];

async function makeAdmin(email) {
  const user = await User.findOne({ email });
  if (!user) {
    console.error(`No user found with email ${email}. Sign up first, then run this command.`);
    process.exit(1);
  }
  user.role = 'admin';
  user.approved = true;
  user.emailVerified = true;
  await user.save();
  console.log(`${email} is now an admin and approved.`);
}

async function seedVideos() {
  let inserted = 0;
  for (const video of SAMPLE_VIDEOS) {
    const exists = await Video.findOne({ title: video.title }).lean();
    if (exists) continue;
    const id = await nextId('videos');
    await Video.create({ id, ...video });
    inserted += 1;
  }
  console.log(`Inserted ${inserted} sample videos.`);
}

async function seedAdmin() {
  const existing = await User.findOne({ email: 'admin@example.com' }).lean();
  if (existing) {
    console.log('Default admin already exists (admin@example.com).');
    return;
  }
  const id = await nextId('users');
  await User.create({
    id,
    name: 'Admin User',
    email: 'admin@example.com',
    passwordHash: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    approved: true,
    emailVerified: true,
    createdAt: new Date().toISOString()
  });
  console.log('Created default admin: admin@example.com / admin123');
}

const [, , cmd, arg] = process.argv;

try {
  await connectDB();
  if (cmd === 'make-admin' && arg) {
    await makeAdmin(arg);
  } else if (cmd === 'seed-videos') {
    await seedVideos();
  } else if (cmd === 'seed-admin' || !cmd) {
    await seedAdmin();
    if (!cmd) await seedVideos();
  } else {
    console.log('Usage: node seed.js [seed-admin | seed-videos | make-admin <email>]');
    process.exit(1);
  }
  process.exit(0);
} catch (err) {
  console.error(err);
  process.exit(1);
}
