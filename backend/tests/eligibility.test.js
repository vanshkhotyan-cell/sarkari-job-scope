const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateAge,
  evaluateJobEligibility,
  matchStudentToJobs,
} = require('../src/services/eligibilityEngine');
const sampleJobs = require('../src/seed/jobsData');

const FIXED_NOW = new Date('2026-12-10T10:00:00Z');

describe('Eligibility Engine', () => {
  it('calculates exact calendar age in years and months', () => {
    const ageBeforeBirthday = calculateAge('2000-12-25', FIXED_NOW);
    assert.equal(ageBeforeBirthday.years, 25);

    const ageAfterBirthday = calculateAge('2000-12-01', FIXED_NOW);
    assert.equal(ageAfterBirthday.years, 26);
  });

  it('marks 12th pass 20-year-old student eligible for Group D & Constable, not-yet-eligible for SSC CGL', () => {
    const student = {
      _id: 'stu-1',
      fullName: 'Aarav Sharma',
      dateOfBirth: '2006-05-15',
      gender: 'Male',
      category: 'General',
      isPwD: false,
      state: 'Delhi',
      qualification: { level: '12th', scoreType: 'Percentage', scoreValue: 78, percentage: 78 },
      stream: 'Science',
      certifications: [],
    };

    const result = matchStudentToJobs(student, sampleJobs, FIXED_NOW);
    const eligibleTitles = result.eligible.map((item) => item.job.shortCode);
    const notYetMap = Object.fromEntries(
      result.notYetEligible.map((item) => [item.job.shortCode, item.reasons.join('; ')])
    );

    assert.ok(eligibleTitles.includes('RRB Group D'));
    assert.ok(eligibleTitles.includes('Police Constable'));
    assert.ok(notYetMap['SSC CGL'].includes('Needs Graduate'));
    assert.ok(notYetMap['IBPS PO'].includes('Needs Graduate'));
  });

  it('applies OBC +3 year age relaxation correctly for Police Constable', () => {
    const general27 = {
      dateOfBirth: '1999-06-10',
      category: 'General',
      isPwD: false,
      qualification: { level: '12th', percentage: 65 },
      stream: 'Arts',
      certifications: [],
    };
    const obc27 = { ...general27, category: 'OBC' };
    const constableJob = sampleJobs.find((j) => j.shortCode === 'Police Constable');

    const genEval = evaluateJobEligibility(general27, constableJob, FIXED_NOW);
    const obcEval = evaluateJobEligibility(obc27, constableJob, FIXED_NOW);

    assert.equal(genEval.status, 'INELIGIBLE');
    assert.match(genEval.reasons[0], /Age limit exceeded/);
    assert.equal(obcEval.status, 'ELIGIBLE');
    assert.equal(obcEval.ageDetails.effectiveMaxAge, 28);
  });

  it('flags missing CTET/B.Ed certifications as NOT_YET_ELIGIBLE for KVS Teacher', () => {
    const graduateWithoutBEd = {
      dateOfBirth: '2001-03-10',
      category: 'EWS',
      isPwD: false,
      qualification: { level: 'Graduate', percentage: 68 },
      stream: 'Science',
      certifications: [],
    };
    const kvsJob = sampleJobs.find((j) => j.shortCode === 'KVS Teacher');

    const evalResult = evaluateJobEligibility(graduateWithoutBEd, kvsJob, FIXED_NOW);
    assert.equal(evalResult.status, 'NOT_YET_ELIGIBLE');
    assert.match(evalResult.reasons[0], /Needs certification: CTET, B\.Ed/);
    assert.equal(evalResult.applicationStatus, 'UPCOMING');
  });

  it('flags low percentage as INELIGIBLE when qualification level is met', () => {
    const graduateLowMarks = {
      dateOfBirth: '2000-01-10',
      category: 'General',
      isPwD: false,
      qualification: { level: 'Graduate', percentage: 44 },
      stream: 'Arts',
      certifications: ['CTET', 'B.Ed'],
    };
    const kvsJob = sampleJobs.find((j) => j.shortCode === 'KVS Teacher');

    const evalResult = evaluateJobEligibility(graduateLowMarks, kvsJob, FIXED_NOW);
    assert.equal(evalResult.status, 'INELIGIBLE');
    assert.match(evalResult.reasons[0], /Minimum 50% required/);
  });
});
