import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true
    },
    course: { type: String, required: [true, 'Course is required'], trim: true },
    phone: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
export default Student;
