const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const QUALIFICATION_LEVELS = ['10th', '12th', 'Diploma', 'Graduate', 'Post-Graduate'];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD'];
const GENDERS = ['Male', 'Female', 'Other'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    studentProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    fullName: { type: String, required: [true, 'Full name is required'], trim: true },
    dateOfBirth: { type: Date, required: [true, 'Date of birth is required'] },
    gender: { type: String, enum: GENDERS, required: [true, 'Gender is required'] },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    isPwD: { type: Boolean, default: false },
    state: { type: String, required: [true, 'State / Domicile is required'], trim: true },
    qualification: {
      level: {
        type: String,
        enum: QUALIFICATION_LEVELS,
        required: [true, 'Educational qualification level is required'],
      },
      scoreType: { type: String, enum: ['Percentage', 'CGPA'], default: 'Percentage' },
      scoreValue: {
        type: Number,
        required: [true, 'Percentage or CGPA is required'],
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100'],
      },
      percentage: { type: Number, min: 0, max: 100 },
    },
    stream: { type: String, required: [true, 'Stream / Subject is required'], trim: true },
    certifications: { type: [String], default: [] },
    email: { type: String, trim: true, lowercase: true, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

studentSchema.pre('save', function normalizeStudentFields(next) {
  if (this.category === 'PwD') {
    this.isPwD = true;
  }
  if (this.qualification && typeof this.qualification.scoreValue === 'number') {
    if (this.qualification.scoreType === 'CGPA') {
      this.qualification.percentage = Math.min(100, Number((this.qualification.scoreValue * 9.5).toFixed(2)));
    } else {
      this.qualification.percentage = Number(this.qualification.scoreValue.toFixed(2));
    }
  }
  next();
});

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
    title: { type: String, required: [true, 'Job title is required'], trim: true },
    shortCode: { type: String, trim: true, default: '' },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    vacancyCount: { type: Number, required: [true, 'Vacancy count is required'], min: 1 },
    state: { type: String, default: 'All India', trim: true },
    payScale: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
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
      minLevel: { type: String, enum: QUALIFICATION_LEVELS, required: true },
      allowedStreams: { type: [String], default: ['Any'] },
      minPercentage: { type: Number, default: 0, min: 0, max: 100 },
      requiredCertifications: { type: [String], default: [] },
      notes: { type: String, default: '' },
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
    selectionStages: { type: [selectionStageSchema], default: [] },
    syllabus: { type: [syllabusSubjectSchema], default: [] },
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
    officialWebsite: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);
const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);

module.exports = {
  User,
  Student,
  Job,
  QUALIFICATION_LEVELS,
  CATEGORIES,
  GENDERS,
};
