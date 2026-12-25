const express = require('express');
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  downloadSyllabusPdf,
} = require('../controllers/jobController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getJobs);
router.get('/:id/syllabus-pdf', downloadSyllabusPdf);
router.get('/:id', getJobById);
router.post('/', protect, requireAdmin, createJob);
router.put('/:id', protect, requireAdmin, updateJob);
router.delete('/:id', protect, requireAdmin, deleteJob);

module.exports = router;
