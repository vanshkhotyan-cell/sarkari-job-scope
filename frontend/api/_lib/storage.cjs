const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Student, Job, QUALIFICATION_LEVELS, CATEGORIES, GENDERS } = require('./models.cjs');
const sampleJobs = require('./jobsData.cjs');

// Warm-instance fallback state when MONGO_URI is not configured in Vercel env vars
const memoryStore = global.__sjsMemoryStore || {
  jobs: sampleJobs.map((j) => ({ ...j })),
  users: [],
  students: new Map(),
};
global.__sjsMemoryStore = memoryStore;

function hasMongoUri() {
  return Boolean(process.env.MONGO_URI && process.env.MONGO_URI.trim());
}

async function ensureDatabaseReady() {
  if (!hasMongoUri()) {
    return { mode: 'fallback' };
  }

  if (mongoose.connection.readyState === 1) {
    return { mode: 'mongodb' };
  }

  if (!global.__sjsMongoConnectPromise) {
    global.__sjsMongoConnectPromise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .then(async () => {
        const jobCount = await Job.countDocuments();
        if (jobCount === 0) {
          const jobsWithoutFixedIds = sampleJobs.map(({ _id, ...rest }) => rest);
          await Job.insertMany(jobsWithoutFixedIds);
        }
        const adminExists = await User.findOne({ role: 'admin' });
        if (!adminExists) {
          await User.create({
            name: 'Portal Administrator',
            email: 'admin@sarkarijobscope.in',
            password: 'Admin@123',
            role: 'admin',
          });
        }
        return mongoose.connection;
      })
      .catch((err) => {
        global.__sjsMongoConnectPromise = null;
        throw err;
      });
  }

  await global.__sjsMongoConnectPromise;
  return { mode: 'mongodb' };
}

function normalizeStudentPayload(body) {
  const fullName = String(body.fullName || '').trim();
  const dateOfBirth = body.dateOfBirth;
  const gender = body.gender;
  const category = body.category;
  const state = String(body.state || '').trim();
  const stream = String(body.stream || '').trim();
  const qual = body.qualification || {};
  const level = qual.level;
  const scoreType = qual.scoreType === 'CGPA' ? 'CGPA' : 'Percentage';
  const scoreValue = Number(qual.scoreValue);

  if (!fullName) throw createValidationError('Full name is required');
  if (!dateOfBirth || Number.isNaN(new Date(dateOfBirth).getTime())) {
    throw createValidationError('Valid date of birth is required');
  }
  if (!GENDERS.includes(gender)) throw createValidationError('Valid gender is required');
  if (!CATEGORIES.includes(category)) throw createValidationError('Valid category is required');
  if (!state) throw createValidationError('State / Domicile is required');
  if (!QUALIFICATION_LEVELS.includes(level)) {
    throw createValidationError('Valid educational qualification level is required');
  }
  if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
    throw createValidationError('Valid percentage or CGPA is required');
  }
  if (!stream) throw createValidationError('Stream / Subject is required');

  const percentage =
    scoreType === 'CGPA'
      ? Math.min(100, Number((scoreValue * 9.5).toFixed(2)))
      : Number(scoreValue.toFixed(2));

  return {
    fullName,
    dateOfBirth: new Date(dateOfBirth).toISOString(),
    gender,
    category,
    isPwD: category === 'PwD' ? true : Boolean(body.isPwD),
    state,
    qualification: {
      level,
      scoreType,
      scoreValue,
      percentage,
    },
    stream,
    certifications: Array.isArray(body.certifications) ? body.certifications : [],
    email: String(body.email || '').trim().toLowerCase(),
  };
}

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function encodeFallbackStudentId(studentData) {
  const compact = Buffer.from(JSON.stringify(studentData), 'utf8').toString('base64url');
  return `local_${compact}`;
}

function decodeFallbackStudentId(id) {
  if (!id || typeof id !== 'string') return null;
  if (memoryStore.students.has(id)) {
    return memoryStore.students.get(id);
  }
  if (id.startsWith('local_')) {
    try {
      const json = Buffer.from(id.slice(6), 'base64url').toString('utf8');
      const parsed = JSON.parse(json);
      return { _id: id, ...parsed };
    } catch (_err) {
      return null;
    }
  }
  return null;
}

async function createStudentRecord(body, user = null) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const student = await Student.create({ ...body, user: user ? user._id : null });
    if (user) {
      await User.findByIdAndUpdate(user._id, { studentProfile: student._id });
    }
    return student.toObject();
  }

  const normalized = normalizeStudentPayload(body);
  const id = encodeFallbackStudentId(normalized);
  const record = { _id: id, ...normalized, createdAt: new Date().toISOString() };
  memoryStore.students.set(id, record);
  return record;
}

async function findStudentById(id) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const doc = await Student.findById(id);
    return doc ? doc.toObject() : null;
  }
  return decodeFallbackStudentId(id);
}

async function updateStudentRecord(id, body) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const student = await Student.findById(id);
    if (!student) return null;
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
      if (body[field] !== undefined) student[field] = body[field];
    }
    await student.save();
    return student.toObject();
  }

  const existing = decodeFallbackStudentId(id);
  if (!existing) return null;
  const merged = normalizeStudentPayload({ ...existing, ...body });
  const newId = encodeFallbackStudentId(merged);
  const record = { _id: newId, ...merged, updatedAt: new Date().toISOString() };
  memoryStore.students.set(newId, record);
  return record;
}

async function listJobs(filter = {}) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const docs = await Job.find(filter).sort({ createdAt: -1 });
    return docs.map((d) => d.toObject());
  }

  return memoryStore.jobs.filter((job) => {
    if (filter.$or) {
      const regex = filter.$or[0]?.title;
      const matchesText =
        regex.test(job.title || '') ||
        regex.test(job.department || '') ||
        regex.test(job.description || '') ||
        regex.test(job.shortCode || '');
      if (!matchesText) return false;
    }
    if (filter.department && !filter.department.test(job.department || '')) return false;
    if (
      filter['requiredQualification.minLevel'] &&
      job.requiredQualification?.minLevel !== filter['requiredQualification.minLevel']
    ) {
      return false;
    }
    if (filter.state && !filter.state.test(job.state || '')) return false;
    return true;
  });
}

async function findJobById(id) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const doc = await Job.findById(id);
    return doc ? doc.toObject() : null;
  }
  return memoryStore.jobs.find((j) => j._id === id) || null;
}

async function createJobRecord(body) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const doc = await Job.create(body);
    return doc.toObject();
  }
  const newJob = {
    ...body,
    _id: `localjob_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  memoryStore.jobs.unshift(newJob);
  return newJob;
}

async function updateJobRecord(id, body) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const doc = await Job.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    return doc ? doc.toObject() : null;
  }
  const idx = memoryStore.jobs.findIndex((j) => j._id === id);
  if (idx === -1) return null;
  memoryStore.jobs[idx] = { ...memoryStore.jobs[idx], ...body, _id: id };
  return memoryStore.jobs[idx];
}

async function deleteJobRecord(id) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    const doc = await Job.findByIdAndDelete(id);
    return Boolean(doc);
  }
  const idx = memoryStore.jobs.findIndex((j) => j._id === id);
  if (idx === -1) return false;
  memoryStore.jobs.splice(idx, 1);
  return true;
}

async function findUserByEmailWithPassword(email) {
  const { mode } = await ensureDatabaseReady();
  const normalized = email.toLowerCase();
  if (mode === 'mongodb') {
    return User.findOne({ email: normalized }).select('+password');
  }

  if (normalized === 'admin@sarkarijobscope.in') {
    return {
      _id: 'fallback_admin_1',
      name: 'Portal Administrator',
      email: 'admin@sarkarijobscope.in',
      role: 'admin',
      studentProfile: null,
      async matchPassword(pw) {
        return pw === 'Admin@123';
      },
    };
  }
  return memoryStore.users.find((u) => u.email === normalized) || null;
}

async function findUserByIdSafe(id) {
  const { mode } = await ensureDatabaseReady();
  if (mode === 'mongodb') {
    return User.findById(id).select('-password');
  }
  if (id === 'fallback_admin_1') {
    return {
      _id: 'fallback_admin_1',
      name: 'Portal Administrator',
      email: 'admin@sarkarijobscope.in',
      role: 'admin',
      studentProfile: null,
    };
  }
  const found = memoryStore.users.find((u) => u._id === id);
  if (!found) return null;
  const { passwordHash, matchPassword, ...safe } = found;
  return safe;
}

async function createUserRecord({ name, email, password }) {
  const { mode } = await ensureDatabaseReady();
  const normalized = email.toLowerCase();
  if (mode === 'mongodb') {
    const existing = await User.findOne({ email: normalized });
    if (existing) {
      const err = new Error('An account with this email already exists');
      err.statusCode = 409;
      throw err;
    }
    return User.create({ name, email: normalized, password, role: 'student' });
  }

  if (
    normalized === 'admin@sarkarijobscope.in' ||
    memoryStore.users.some((u) => u.email === normalized)
  ) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    _id: `fallback_user_${Date.now()}`,
    name,
    email: normalized,
    passwordHash,
    role: 'student',
    studentProfile: null,
    async matchPassword(pw) {
      return bcrypt.compare(pw, passwordHash);
    },
  };
  memoryStore.users.push(newUser);
  return newUser;
}

module.exports = {
  hasMongoUri,
  ensureDatabaseReady,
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
};
