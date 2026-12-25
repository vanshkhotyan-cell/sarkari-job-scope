const PDFDocument = require('pdfkit');

/**
 * Generates a structured syllabus & exam guide PDF stream for a Job document.
 */
function streamJobSyllabusPdf(job, res) {
  const safeFilename = `${(job.shortCode || job.title || 'syllabus')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}-syllabus.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  // Header Banner
  doc
    .rect(50, 40, doc.page.width - 100, 65)
    .fill('#1e3a8a');

  doc
    .fillColor('#ffffff')
    .fontSize(18)
    .font('Helvetica-Bold')
    .text('SARKARI JOB SCOPE - OFFICIAL SYLLABUS & GUIDE', 65, 52);

  doc
    .fontSize(11)
    .font('Helvetica')
    .text(`${job.title} (${job.department})`, 65, 78);

  doc.moveDown(2.5);
  doc.fillColor('#111827');

  // Key Overview
  doc.fontSize(13).font('Helvetica-Bold').fillColor('#1e3a8a').text('1. Exam & Eligibility Overview');
  doc.moveDown(0.4);
  doc.fontSize(10).font('Helvetica').fillColor('#1f2937');
  doc.text(`Department: ${job.department}`);
  doc.text(`Vacancies: ${job.vacancyCount.toLocaleString()} | Location: ${job.state}`);
  if (job.payScale) doc.text(`Pay Scale: ${job.payScale}`);
  doc.text(
    `Minimum Qualification: ${job.requiredQualification?.minLevel} (${
      (job.requiredQualification?.allowedStreams || ['Any']).join(', ')
    })`
  );
  doc.text(
    `Age Limit (General): ${job.ageLimit?.minAge} - ${job.ageLimit?.maxAge} years | Relaxations: OBC +${
      job.ageLimit?.relaxations?.OBC ?? 3
    }, SC/ST +${job.ageLimit?.relaxations?.SC ?? 5}, PwD +${job.ageLimit?.relaxations?.PwD ?? 10}`
  );
  doc.moveDown(0.8);

  // Selection Stages
  if (job.selectionStages && job.selectionStages.length > 0) {
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1e3a8a').text('2. Selection Process Stages');
    doc.moveDown(0.4);
    doc.fontSize(10).font('Helvetica').fillColor('#1f2937');
    job.selectionStages.forEach((stage) => {
      const tag = stage.isQualifying ? ' (Qualifying)' : '';
      doc.font('Helvetica-Bold').text(`Stage ${stage.order}: ${stage.stageName}${tag}`);
      if (stage.description) {
        doc.font('Helvetica').text(`   ${stage.description}`);
      }
    });
    doc.moveDown(0.8);
  }

  // Exam Pattern
  if (job.examPattern) {
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1e3a8a').text('3. Exam Pattern');
    doc.moveDown(0.4);
    doc.fontSize(10).font('Helvetica').fillColor('#1f2937');
    doc.text(
      `Questions: ${job.examPattern.totalQuestions} | Total Marks: ${job.examPattern.totalMarks} | Duration: ${job.examPattern.durationMinutes} minutes`
    );
    if (job.examPattern.markingScheme) {
      doc.text(`Marking Scheme: ${job.examPattern.markingScheme}`);
    }
    if (job.examPattern.sections && job.examPattern.sections.length > 0) {
      doc.moveDown(0.3);
      job.examPattern.sections.forEach((sec) => {
        doc.text(`  - ${sec.name}: ${sec.questions} Questions, ${sec.marks} Marks`);
      });
    }
    doc.moveDown(0.8);
  }

  // Subject-wise Syllabus
  doc.fontSize(13).font('Helvetica-Bold').fillColor('#1e3a8a').text('4. Subject-Wise Syllabus');
  doc.moveDown(0.4);
  (job.syllabus || []).forEach((item, idx) => {
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#0f172a').text(`${idx + 1}. ${item.subject}`);
    doc.fontSize(10).font('Helvetica').fillColor('#334155');
    (item.topics || []).forEach((topic) => {
      doc.text(`   • ${topic}`);
    });
    doc.moveDown(0.4);
  });

  // Medical Requirements
  if (job.medicalRequirements && job.medicalRequirements.applicable) {
    doc.moveDown(0.4);
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1e3a8a').text('5. Physical & Medical Standards');
    doc.moveDown(0.4);
    doc.fontSize(10).font('Helvetica').fillColor('#1f2937');
    doc.text(`Height (Male): ${job.medicalRequirements.heightMaleCm}`);
    doc.text(`Height (Female): ${job.medicalRequirements.heightFemaleCm}`);
    doc.text(`Chest (Male): ${job.medicalRequirements.chestCm}`);
    doc.text(`Vision: ${job.medicalRequirements.visionCriteria}`);
    doc.text(`Fitness Criteria: ${job.medicalRequirements.fitnessCriteria}`);
  }

  doc.end();
}

module.exports = { streamJobSyllabusPdf };
