const express = require('express');
const {
  createStudent,
  getStudentById,
  updateStudent,
} = require('../controllers/studentController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', optionalAuth, createStudent);
router.get('/:id', getStudentById);
router.put('/:id', optionalAuth, updateStudent);

module.exports = router;
