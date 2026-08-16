import mongoose from 'mongoose';

const classScheduleSchema = new mongoose.Schema(
  {
    batchYear: {
      type: String,
      required: true,
      enum: ['2027', '2028', 'special'],
      index: true
    },
    title: {
      type: String,
      required: true
    },
    type: {
      type: String,
      required: true,
      enum: ['theory', 'revision', 'paper', 'online', 'special'],
      lowercase: true
    },
    when: {
      type: String,
      required: true,
      example: 'Sunday'
    },
    time: {
      type: String,
      required: true,
      example: '11:00 AM - 1:00 PM'
    },
    place: {
      type: String,
      required: true,
      example: 'IQ Welimada'
    },
    description: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

export default mongoose.model('ClassSchedule', classScheduleSchema);
