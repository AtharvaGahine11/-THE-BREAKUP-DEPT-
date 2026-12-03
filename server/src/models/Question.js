const mongoose = require('mongoose');
const { DEPARTMENTS } = require('../config/constants');

const weightSchema = new mongoose.Schema(
  {
    communication: { type: Number, required: true, min: -3, max: 3, validate: Number.isInteger },
    loyalty: { type: Number, required: true, min: -3, max: 3, validate: Number.isInteger },
    effort: { type: Number, required: true, min: -3, max: 3, validate: Number.isInteger },
    drama: { type: Number, required: true, min: -3, max: 3, validate: Number.isInteger },
    commitment: { type: Number, required: true, min: -3, max: 3, validate: Number.isInteger },
  },
  { _id: false }
);

const optionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      enum: ['A', 'B', 'C', 'D'],
    },
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    weights: {
      type: weightSchema,
      required: true,
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      required: true,
      enum: DEPARTMENTS,
    },
    type: {
      type: String,
      required: true,
      enum: ['multiple_choice', 'scenario', 'this_or_that', 'hypothetical', 'personality'],
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 300,
    },
    options: {
      type: [optionSchema],
      required: true,
      validate: {
        validator(val) {
          return Array.isArray(val) && val.length >= 2 && val.length <= 4;
        },
        message: 'A question must have between 2 and 4 options',
      },
    },
    skippable: {
      type: Boolean,
      default: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      required: true,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    inQuick: {
      type: Boolean,
      default: false,
    },
    inFull: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

questionSchema.index({ department: 1, active: 1 });
questionSchema.index({ active: 1, order: 1 });

questionSchema.methods.toPublicObject = function toPublicObject() {
  return {
    id: this._id.toString(),
    code: this.code,
    department: this.department,
    type: this.type,
    prompt: this.prompt,
    options: this.options.map((opt) => ({
      key: opt.key,
      label: opt.label,
    })),
    skippable: Boolean(this.skippable),
    order: this.order,
    version: this.version,
    inQuick: Boolean(this.inQuick),
    inFull: Boolean(this.inFull),
  };
};

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
