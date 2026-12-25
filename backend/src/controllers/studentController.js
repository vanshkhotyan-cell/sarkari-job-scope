const Student = require('../models/Student');
const User = require('../models/User');
const { calculateAge } = require('../services/eligibilityEngine');

async function createStudent(req, res, next) {
  try {
    const payload = {
      ...req.body,
      user: req.user ? req.user._id : null,
    };

    const student = await Student.create(payload);

    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { studentProfile: student._id });
    }

    const age = calculateAge(student.dateOfBirth);
    res.status(201).json({
      ...student.toObject(),
      age,
    });
  } catch (err) {
    next(err);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const age = calculateAge(student.dateOfBirth);
    res.json({
      ...student.toObject(),
      age,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const allowedFields = [
      'fullName',
      'dateOfBirth',
      'gender',
      'category',
      'isPwD',
      'state',
      'qualification',
      'stream',
      'certifications',
      'email',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    }

    await student.save();
    const age = calculateAge(student.dateOfBirth);
    res.json({
      ...student.toObject(),
      age,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createStudent, getStudentById, updateStudent };
