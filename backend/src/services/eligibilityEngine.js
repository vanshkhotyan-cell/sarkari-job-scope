const QUALIFICATION_RANK = {
  '10th': 1,
  '12th': 2,
  Diploma: 2.5,
  Graduate: 3,
  'Post-Graduate': 4,
};

/**
 * Computes exact age in completed years and remaining months between DOB and referenceDate.
 */
function calculateAge(dateOfBirth, referenceDate = new Date()) {
  const dob = new Date(dateOfBirth);
  const ref = new Date(referenceDate);

  if (Number.isNaN(dob.getTime())) {
    throw new Error('Invalid date of birth');
  }

  let years = ref.getUTCFullYear() - dob.getUTCFullYear();
  let months = ref.getUTCMonth() - dob.getUTCMonth();
  const days = ref.getUTCDate() - dob.getUTCDate();

  if (days < 0) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
  };
}

/**
 * Determines whether the job application window is OPEN, UPCOMING, or CLOSED.
 */
function getApplicationStatus(applicationDates, now = new Date()) {
  if (!applicationDates || !applicationDates.startDate || !applicationDates.endDate) {
    return 'OPEN';
  }
  const start = new Date(applicationDates.startDate);
  const end = new Date(applicationDates.endDate);

  if (now < start) return 'UPCOMING';
  if (now > end) return 'CLOSED';
  return 'OPEN';
}

/**
 * Evaluates a single job against a student profile.
 * Returns status: 'ELIGIBLE' | 'NOT_YET_ELIGIBLE' | 'INELIGIBLE'
 */
function evaluateJobEligibility(student, job, now = new Date()) {
  const ageReferenceDate = job.ageLimit?.asOnDate ? new Date(job.ageLimit.asOnDate) : now;
  const ageAtCheck = calculateAge(student.dateOfBirth, ageReferenceDate);
  const currentAge = calculateAge(student.dateOfBirth, now);

  const minAge = job.ageLimit?.minAge ?? 18;
  const baseMaxAge = job.ageLimit?.maxAge ?? 30;
  const relaxations = job.ageLimit?.relaxations || {};

  let relaxationYears = relaxations[student.category] ?? 0;
  if (student.isPwD && student.category !== 'PwD') {
    relaxationYears = Math.max(relaxationYears, relaxations.PwD ?? 10);
  }
  const effectiveMaxAge = baseMaxAge + relaxationYears;

  const ineligibleReasons = [];
  const notYetReasons = [];

  // 1. Category check
  const allowedCategories = job.allowedCategories || [];
  if (allowedCategories.length > 0) {
    const categoryMatches =
      allowedCategories.includes(student.category) ||
      (student.isPwD && allowedCategories.includes('PwD'));
    if (!categoryMatches) {
      ineligibleReasons.push(`Category '${student.category}' is not eligible for this post`);
    }
  }

  // 2. Age check
  if (ageAtCheck.years > effectiveMaxAge) {
    ineligibleReasons.push(
      `Age limit exceeded (${ageAtCheck.years} yrs > max ${effectiveMaxAge} yrs including ${relaxationYears} yr relaxation)`
    );
  } else if (ageAtCheck.years < minAge) {
    const diff = minAge - ageAtCheck.years;
    notYetReasons.push(
      `Minimum age ${minAge} years required (currently ${ageAtCheck.years} yrs; eligible in ${diff} yr${diff > 1 ? 's' : ''})`
    );
  }

  // 3. Qualification level check
  const studentLevel = student.qualification?.level;
  const requiredLevel = job.requiredQualification?.minLevel;
  const studentRank = QUALIFICATION_RANK[studentLevel] ?? 0;
  const requiredRank = QUALIFICATION_RANK[requiredLevel] ?? 0;
  const meetsQualificationLevel = studentRank >= requiredRank;

  if (!meetsQualificationLevel) {
    notYetReasons.push(`Needs ${requiredLevel} qualification (current: ${studentLevel})`);
  } else {
    // 4. Stream check (only evaluated once minimum qualification level is reached)
    const allowedStreams = job.requiredQualification?.allowedStreams || ['Any'];
    const allowsAnyStream =
      allowedStreams.length === 0 ||
      allowedStreams.some((s) => s.toLowerCase() === 'any');

    if (!allowsAnyStream) {
      const studentStream = (student.stream || '').toLowerCase();
      const streamMatches = allowedStreams.some(
        (s) => s.toLowerCase() === studentStream
      );
      if (!streamMatches) {
        ineligibleReasons.push(
          `Requires ${allowedStreams.join(' / ')} stream (your stream: ${student.stream})`
        );
      }
    }

    // 5. Minimum percentage check
    const minPercentage = job.requiredQualification?.minPercentage ?? 0;
    const studentPercentage =
      student.qualification?.percentage ??
      (student.qualification?.scoreType === 'CGPA'
        ? Math.min(100, Number((student.qualification.scoreValue * 9.5).toFixed(2)))
        : student.qualification?.scoreValue ?? 0);

    if (minPercentage > 0 && studentPercentage < minPercentage) {
      ineligibleReasons.push(
        `Minimum ${minPercentage}% required (your score: ${studentPercentage}%)`
      );
    }
  }

  // 6. Required certifications check
  const requiredCerts = job.requiredQualification?.requiredCertifications || [];
  if (requiredCerts.length > 0) {
    const studentCertsLower = (student.certifications || []).map((c) => c.toLowerCase());
    const missingCerts = requiredCerts.filter(
      (cert) => !studentCertsLower.includes(cert.toLowerCase())
    );
    if (missingCerts.length > 0) {
      notYetReasons.push(`Needs certification: ${missingCerts.join(', ')}`);
    }
  }

  // Classify final status
  let status = 'ELIGIBLE';
  let reasons = [];

  if (ineligibleReasons.length > 0) {
    status = 'INELIGIBLE';
    reasons = ineligibleReasons;
  } else if (notYetReasons.length > 0) {
    status = 'NOT_YET_ELIGIBLE';
    reasons = notYetReasons;
  } else {
    status = 'ELIGIBLE';
    reasons = [
      `Meets age (${ageAtCheck.years} yrs ≤ ${effectiveMaxAge} yrs), qualification (${studentLevel}), and category (${student.category}) criteria.`,
    ];
  }

  const applicationStatus = getApplicationStatus(job.applicationDates, now);

  return {
    job: typeof job.toObject === 'function' ? job.toObject() : job,
    status,
    applicationStatus,
    reasons,
    ageDetails: {
      currentAgeYears: currentAge.years,
      currentAgeMonths: currentAge.months,
      ageCheckedYears: ageAtCheck.years,
      minAge,
      baseMaxAge,
      relaxationYears,
      effectiveMaxAge,
    },
  };
}

/**
 * Matches a student against all jobs and returns grouped lists + counts.
 */
function matchStudentToJobs(student, jobs, now = new Date()) {
  const eligible = [];
  const notYetEligible = [];
  const ineligible = [];

  for (const job of jobs) {
    const evaluation = evaluateJobEligibility(student, job, now);
    if (evaluation.status === 'ELIGIBLE') {
      eligible.push(evaluation);
    } else if (evaluation.status === 'NOT_YET_ELIGIBLE') {
      notYetEligible.push(evaluation);
    } else {
      ineligible.push(evaluation);
    }
  }

  const currentAge = calculateAge(student.dateOfBirth, now);

  return {
    student: {
      _id: student._id,
      fullName: student.fullName,
      dateOfBirth: student.dateOfBirth,
      age: currentAge,
      gender: student.gender,
      category: student.category,
      isPwD: student.isPwD,
      state: student.state,
      qualification: student.qualification,
      stream: student.stream,
      certifications: student.certifications,
    },
    counts: {
      eligible: eligible.length,
      notYetEligible: notYetEligible.length,
      ineligible: ineligible.length,
      upcomingEligible: eligible.filter((e) => e.applicationStatus === 'UPCOMING').length,
      total: jobs.length,
    },
    eligible,
    notYetEligible,
    ineligible,
  };
}

module.exports = {
  QUALIFICATION_RANK,
  calculateAge,
  getApplicationStatus,
  evaluateJobEligibility,
  matchStudentToJobs,
};
