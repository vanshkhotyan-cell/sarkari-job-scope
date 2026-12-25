const mongoose = require('mongoose');

const QUALIFICATION_LEVELS = ['10th', '12th', 'Diploma', 'Graduate', 'Post-Graduate'];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD'];
const GENDERS = ['Male', 'Female', 'Other'];

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      enum: GENDERS,
      required: [true, 'Gender is required'],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, 'Category is required'],
    },
    isPwD: {
      type: Boolean,
      default: false,
    },
    state: {
      type: String,
      required: [true, 'State / Domicile is required'],
      trim: true,
    },
    qualification: {
      level: {
        type: String,
        enum: QUALIFICATION_LEVELS,
        required: [true, 'Educational qualification level is required'],
      },
      scoreType: {
        type: String,
        enum: ['Percentage', 'CGPA'],
        default: 'Percentage',
      },
      scoreValue: {
        type: Number,
        required: [true, 'Percentage or CGPA is required'],
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100'],
      },
      percentage: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    stream: {
      type: String,
      required: [true, 'Stream / Subject is required'],
      trim: true,
    },
    certifications: {
      type: [String],
      default: [],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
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

module.exports = mongoose.model('Student', studentSchema);
module.exports.QUALIFICATION_LEVELS = QUALIFICATION_LEVELS;
module.exports.CATEGORIES = CATEGORIES;
module.exports.GENDERS = GENDERS;
