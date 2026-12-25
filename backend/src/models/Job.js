const mongoose = require('mongoose');
const { QUALIFICATION_LEVELS, CATEGORIES } = require('./Student');

const selectionStageSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    stageName: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    isQualifying: { type: Boolean, default: false },
  },
  { _id: false }
);

const syllabusSubjectSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    topics: { type: [String], default: [] },
  },
  { _id: false }
);

const examSectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    questions: { type: Number, required: true, min: 1 },
    marks: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    shortCode: {
      type: String,
      trim: true,
      default: '',
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    vacancyCount: {
      type: Number,
      required: [true, 'Vacancy count is required'],
      min: [1, 'Vacancy count must be at least 1'],
    },
    state: {
      type: String,
      default: 'All India',
      trim: true,
    },
    payScale: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    ageLimit: {
      minAge: { type: Number, required: true, min: 14 },
      maxAge: { type: Number, required: true, min: 18 },
      relaxations: {
        General: { type: Number, default: 0 },
        OBC: { type: Number, default: 3 },
        SC: { type: Number, default: 5 },
        ST: { type: Number, default: 5 },
        EWS: { type: Number, default: 0 },
        PwD: { type: Number, default: 10 },
      },
      asOnDate: { type: Date, default: null },
    },
    requiredQualification: {
      minLevel: {
        type: String,
        enum: QUALIFICATION_LEVELS,
        required: [true, 'Minimum qualification level is required'],
      },
      allowedStreams: {
        type: [String],
        default: ['Any'],
      },
      minPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      requiredCertifications: {
        type: [String],
        default: [],
      },
      notes: {
        type: String,
        default: '',
      },
    },
    allowedCategories: {
      type: [String],
      enum: CATEGORIES,
      default: ['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD'],
    },
    applicationDates: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    selectionStages: {
      type: [selectionStageSchema],
      default: [],
    },
    syllabus: {
      type: [syllabusSubjectSchema],
      default: [],
    },
    examPattern: {
      totalQuestions: { type: Number, default: 100 },
      totalMarks: { type: Number, default: 100 },
      durationMinutes: { type: Number, default: 60 },
      markingScheme: { type: String, default: '' },
      negativeMarking: { type: String, default: 'None' },
      sections: { type: [examSectionSchema], default: [] },
    },
    medicalRequirements: {
      applicable: { type: Boolean, default: false },
      heightMaleCm: { type: String, default: 'Not Applicable' },
      heightFemaleCm: { type: String, default: 'Not Applicable' },
      chestCm: { type: String, default: 'Not Applicable' },
      weightCriteria: { type: String, default: 'Proportionate to height and age' },
      visionCriteria: { type: String, default: 'Standard medical fitness' },
      fitnessCriteria: { type: String, default: 'No specific physical/medical standards' },
    },
    officialWebsite: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
