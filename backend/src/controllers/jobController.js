const Job = require('../models/Job');
const { getApplicationStatus } = require('../services/eligibilityEngine');
const { streamJobSyllabusPdf } = require('../services/syllabusPdfService');

async function getJobs(req, res, next) {
  try {
    const { search, department, qualification, state, status } = req.query;
    const filter = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { department: regex }, { description: regex }, { shortCode: regex }];
    }
    if (department && department !== 'All') {
      filter.department = new RegExp(department, 'i');
    }
    if (qualification && qualification !== 'All') {
      filter['requiredQualification.minLevel'] = qualification;
    }
    if (state && state !== 'All') {
      filter.state = new RegExp(state, 'i');
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    const now = new Date();

    let enriched = jobs.map((job) => ({
      ...job.toObject(),
      applicationStatus: getApplicationStatus(job.applicationDates, now),
    }));

    if (status && status !== 'All') {
      enriched = enriched.filter((j) => j.applicationStatus === status.toUpperCase());
    }

    res.json({
      count: enriched.length,
      jobs: enriched,
    });
  } catch (err) {
    next(err);
  }
}

async function getJobById(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }

    res.json({
      ...job.toObject(),
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
}

async function createJob(req, res, next) {
  try {
    const job = await Job.create(req.body);
    res.status(201).json({
      ...job.toObject(),
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
}

async function updateJob(req, res, next) {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    res.json({
      ...job.toObject(),
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
}

async function deleteJob(req, res, next) {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    res.json({ message: 'Job posting deleted successfully', id: req.params.id });
  } catch (err) {
    next(err);
  }
}

async function downloadSyllabusPdf(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    streamJobSyllabusPdf(job, res);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  downloadSyllabusPdf,
};
