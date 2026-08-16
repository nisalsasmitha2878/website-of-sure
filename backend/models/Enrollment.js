import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    whatsapp: { type: String, required: true },
    batch: { type: String, default: null },
    status: { type: String, default: 'new' },
    createdAt: { type: String, default: () => new Date().toISOString() }
  },
  { versionKey: false }
);

export default mongoose.models.Enrollment || mongoose.model('Enrollment', enrollmentSchema);
