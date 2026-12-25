import express from 'express';
import Student from '../models/Student.js';

const router = express.Router();

// @route   GET /api/students/stats
// @desc    Dashboard statistics: total students and per-course counts
router.get('/stats', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const byCourse = await Student.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const totalCourses = byCourse.length;
    res.json({ totalStudents, totalCourses, byCourse });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/students
// @desc    List students, supports ?search= (name or roll number) and ?course=
router.get('/', async (req, res) => {
  try {
    const { search = '', course = '' } = req.query;
    const query = {};

    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: rx }, { rollNumber: rx }];
    }
    if (course) query.course = course;

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/students/:id
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST /api/students
router.post('/', async (req, res) => {
  try {
    const { name, rollNumber, email, course, phone } = req.body;
    if (!name || !rollNumber || !email || !course) {
      return res.status(400).json({ message: 'Name, roll number, email and course are required' });
    }
    const student = await Student.create({ name, rollNumber, email, course, phone });
    res.status(201).json(student);
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      return res.status(409).json({ message: `A student with this ${field} already exists` });
    }
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/students/:id
router.put('/:id', async (req, res) => {
  try {
    const { name, rollNumber, email, course, phone } = req.body;
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { name, rollNumber, email, course, phone },
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      return res.status(409).json({ message: `A student with this ${field} already exists` });
    }
    res.status(500).json({ message: err.message });
  }
});

// @route   DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
