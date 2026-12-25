const Student = require('../models/Student');
const Job = require('../models/Job');
const { matchStudentToJobs } = require('../services/eligibilityEngine');

async function getEligibilityForStudent(req, res, next) {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const jobs = await Job.find({}).sort({ 'applicationDates.endDate': 1 });
    const result = matchStudentToJobs(student, jobs);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getEligibilityForStudent };
