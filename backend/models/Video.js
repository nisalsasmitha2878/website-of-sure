import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    category: { type: String, required: true },
    lessonLabel: { type: String, required: true },
    title: { type: String, required: true },
    duration: { type: String, default: '' },
    embedUrl: { type: String, required: true },
    order: { type: Number, default: 1 },
    requiresLogin: { type: Boolean, default: true }
  },
  { versionKey: false }
);

export default mongoose.models.Video || mongoose.model('Video', videoSchema);
