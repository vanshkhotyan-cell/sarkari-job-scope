const { describe, it, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const Student = require('../src/models/Student');
const Job = require('../src/models/Job');
const User = require('../src/models/User');
const sampleJobs = require('../src/seed/jobsData');
const { JWT_SECRET } = require('../src/middleware/authMiddleware');

const seededJobsWithIds = sampleJobs.map((job, idx) => ({
  ...job,
  _id: `65a00000000000000000000${idx + 1}`,
  toObject() {
    return this;
  },
}));

const sampleStudent = {
  _id: '65b000000000000000000001',
  fullName: 'Riya Verma',
  dateOfBirth: new Date('2002-04-12T00:00:00Z'),
  gender: 'Female',
  category: 'OBC',
  isPwD: false,
  state: 'Uttar Pradesh',
  qualification: {
    level: 'Graduate',
    scoreType: 'Percentage',
    scoreValue: 72,
    percentage: 72,
  },
  stream: 'Science',
  certifications: [],
  toObject() {
    return this;
  },
};

describe('Sarkari Job Scope API Routes', () => {
  let server;
  let baseUrl;

  before(async () => {
    mock.method(Student, 'create', async (payload) => ({
      ...sampleStudent,
      ...payload,
      toObject() {
        return { ...sampleStudent, ...payload };
      },
    }));
    mock.method(Student, 'findById', async (id) =>
      id === sampleStudent._id ? sampleStudent : null
    );
    mock.method(Job, 'find', () => ({
      sort: async () => seededJobsWithIds,
    }));
    mock.method(Job, 'findById', async (id) =>
      seededJobsWithIds.find((j) => j._id === id) || null
    );
    mock.method(Job, 'create', async (payload) => ({
      ...payload,
      _id: '65a000000000000000000099',
      toObject() {
        return { ...payload, _id: '65a000000000000000000099' };
      },
    }));
    mock.method(User, 'findById', () => ({
      select: async () => ({
        _id: '65c000000000000000000001',
        name: 'Portal Administrator',
        email: 'admin@sarkarijobscope.in',
        role: 'admin',
      }),
    }));

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    mock.restoreAll();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
  });

  it('POST /api/students and GET /api/eligibility/:studentId return matched categories', async () => {
    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Riya Verma',
        dateOfBirth: '2002-04-12',
        gender: 'Female',
        category: 'OBC',
        state: 'Uttar Pradesh',
        qualification: { level: 'Graduate', scoreType: 'Percentage', scoreValue: 72 },
        stream: 'Science',
      }),
    });
    assert.equal(createRes.status, 201);
    const studentBody = await createRes.json();
    assert.equal(studentBody.fullName, 'Riya Verma');

    const eligRes = await fetch(`${baseUrl}/api/eligibility/${sampleStudent._id}`);
    assert.equal(eligRes.status, 200);
    const eligBody = await eligRes.json();
    assert.equal(eligBody.counts.total, 5);
    assert.ok(eligBody.counts.eligible >= 3);
    assert.ok(eligBody.notYetEligible.some((e) => e.job.shortCode === 'KVS Teacher'));
  });

  it('GET /api/jobs/:id/syllabus-pdf streams a valid PDF document', async () => {
    const res = await fetch(`${baseUrl}/api/jobs/${seededJobsWithIds[0]._id}/syllabus-pdf`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'application/pdf');
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.subarray(0, 5).toString('utf8').startsWith('%PDF-'));
  });

  it('POST /api/jobs requires admin auth and creates job when authorized', async () => {
    const unauth = await fetch(`${baseUrl}/api/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Post' }),
    });
    assert.equal(unauth.status, 401);

    const adminToken = jwt.sign({ id: '65c000000000000000000001' }, JWT_SECRET);
    const authed = await fetch(`${baseUrl}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'UPSC CDS Exam',
        department: 'Union Public Service Commission',
        vacancyCount: 457,
        ageLimit: { minAge: 20, maxAge: 24 },
        requiredQualification: { minLevel: 'Graduate', allowedStreams: ['Any'] },
        applicationDates: { startDate: '2026-12-01', endDate: '2027-01-10' },
      }),
    });
    assert.equal(authed.status, 201);
    const created = await authed.json();
    assert.equal(created.title, 'UPSC CDS Exam');
  });
});
