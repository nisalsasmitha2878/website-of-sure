import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { connectDB } from './db.js';
import authRoutes from './routes/auth.js';
import enrollRoutes from './routes/enroll.js';
import adminRoutes from './routes/admin.js';
import videosRoutes from './routes/videos.js';
import classSchedulesRoutes from './routes/classSchedules.js';

const app = express();

// CLIENT_ORIGIN can be a single URL or a comma-separated list of URLs
// (e.g. "https://mysite.vercel.app,https://mysite.com,http://localhost:5173").
// This lets the same backend safely serve a production domain, a custom
// domain, and local dev at once, and rejects everything else.
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow tools like curl/Postman with no Origin header, and allow
      // any origin if CLIENT_ORIGIN was left empty (e.g. during first setup).
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true
  })
);
app.use(express.json());
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  next(err);
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection error:', err);
    res.status(500).json({ error: 'Database connection failed.' });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/enroll', enrollRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/class-schedules', classSchedulesRoutes);

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;
  app.listen(port, async () => {
    try {
      await connectDB();
      console.log(`ICT Suraweera API listening on port ${port}`);
    } catch (err) {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    }
  });
}

export default app;
