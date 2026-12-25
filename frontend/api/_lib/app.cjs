const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const {
  hasMongoUri,
  createStudentRecord,
  findStudentById,
  updateStudentRecord,
  listJobs,
  findJobById,
  createJobRecord,
  updateJobRecord,
  deleteJobRecord,
  findUserByEmailWithPassword,
  findUserByIdSafe,
  createUserRecord,
} = require('./storage.cjs');

const {
  calculateAge,
  getApplicationStatus,
  matchStudentToJobs,
} = require('./eligibilityEngine.cjs');

const { streamJobSyllabusPdf } = require('./syllabusPdfService.cjs');

const JWT_SECRET =
  process.env.JWT_SECRET || 'sarkari_job_scope_dev_secret_key_change_in_prod';

function generateToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, missing token' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await findUserByIdSafe(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    req.user = user;
    next();
  } catch (_err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await findUserByIdSafe(decoded.id);
  } catch (_err) {
    req.user = null;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin privileges required' });
  }
  next();
}

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Normalize rewritten Vercel URLs so Express routes always see /api/...
app.use((req, _res, next) => {
  if (!req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Sarkari Job Scope API',
    storageMode: hasMongoUri() ? 'mongodb' : 'serverless-fallback',
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const user = await createUserRecord({ name, email, password });
    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentProfile,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await findUserByEmailWithPassword(email);
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentProfile,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/auth/me', protect, (req, res) => {
  res.json({ user: req.user });
});

// Student routes
app.post('/api/students', optionalAuth, async (req, res, next) => {
  try {
    const student = await createStudentRecord(req.body || {}, req.user);
    const age = calculateAge(student.dateOfBirth);
    res.status(201).json({ ...student, age });
  } catch (err) {
    next(err);
  }
});

app.get('/api/students/:id', async (req, res, next) => {
  try {
    const student = await findStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    const age = calculateAge(student.dateOfBirth);
    res.json({ ...student, age });
  } catch (err) {
    next(err);
  }
});

app.put('/api/students/:id', optionalAuth, async (req, res, next) => {
  try {
    const student = await updateStudentRecord(req.params.id, req.body || {});
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    const age = calculateAge(student.dateOfBirth);
    res.json({ ...student, age });
  } catch (err) {
    next(err);
  }
});

// Job routes
app.get('/api/jobs', async (req, res, next) => {
  try {
    const { search, department, qualification, state, status } = req.query;
    const filter = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { title: regex },
        { department: regex },
        { description: regex },
        { shortCode: regex },
      ];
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

    const jobs = await listJobs(filter);
    const now = new Date();

    let enriched = jobs.map((job) => ({
      ...job,
      applicationStatus: getApplicationStatus(job.applicationDates, now),
    }));

    if (status && status !== 'All') {
      enriched = enriched.filter((j) => j.applicationStatus === status.toUpperCase());
    }

    res.json({ count: enriched.length, jobs: enriched });
  } catch (err) {
    next(err);
  }
});

app.get('/api/jobs/:id/syllabus-pdf', async (req, res, next) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    streamJobSyllabusPdf(job, res);
  } catch (err) {
    next(err);
  }
});

app.get('/api/jobs/:id', async (req, res, next) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    res.json({
      ...job,
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/jobs', protect, requireAdmin, async (req, res, next) => {
  try {
    const job = await createJobRecord(req.body || {});
    res.status(201).json({
      ...job,
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
});

app.put('/api/jobs/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const job = await updateJobRecord(req.params.id, req.body || {});
    if (!job) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    res.json({
      ...job,
      applicationStatus: getApplicationStatus(job.applicationDates),
    });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/jobs/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const deleted = await deleteJobRecord(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Government job posting not found' });
    }
    res.json({ message: 'Job posting deleted successfully', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// Eligibility route
app.get('/api/eligibility/:studentId', async (req, res, next) => {
  try {
    const student = await findStudentById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const jobs = await listJobs({});
    jobs.sort(
      (a, b) =>
        new Date(a.applicationDates?.endDate || 0) - new Date(b.applicationDates?.endDate || 0)
    );
    const result = matchStudentToJobs(student, jobs);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.use((req, res) => {
  res.status(404).json({ message: `Route not found - ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal Server Error';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate record already exists';
  }

  res.status(statusCode).json({ message });
});

module.exports = app;
