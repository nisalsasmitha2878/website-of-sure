import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    phoneNumber: { type: String, default: null },
    school: { type: String, default: null },
    address: { type: String, default: null },
    studentImage: { type: String, default: null },
    alBatchYear: { type: String, default: null },
    role: { type: String, enum: ['admin', 'student'], default: 'student' },
    approved: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    createdAt: { type: String, default: () => new Date().toISOString() }
  },
  { versionKey: false }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
