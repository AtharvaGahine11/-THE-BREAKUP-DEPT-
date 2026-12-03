const mongoose = require('mongoose');
const { REPORT_DISCLAIMER } = require('../config/constants');

const scoreIntField = {
  type: Number,
  required: true,
  min: 0,
  max: 100,
  validate: Number.isInteger,
};

const reportSchema = new mongoose.Schema(
  {
    reportCode: {
      type: String,
      required: true,
      unique: true,
      match: /^BD-[A-Z0-9]{4}-\d{4}$/,
    },
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      unique: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    mode: {
      type: String,
      enum: ['quick', 'full'],
      required: true,
    },
    scores: {
      communication: scoreIntField,
      loyalty: scoreIntField,
      effort: scoreIntField,
      drama: scoreIntField,
      commitment: scoreIntField,
      overall: scoreIntField,
    },
    classification: {
      code: { type: String, required: true },
      label: { type: String, required: true },
      rangeVersion: { type: Number, required: true },
    },
    verdict: {
      code: { type: String, required: true },
      text: { type: String, required: true },
    },
    comments: {
      communication: { type: String, required: true },
      loyalty: { type: String, required: true },
      effort: { type: String, required: true },
      drama: { type: String, required: true },
      commitment: { type: String, required: true },
    },
    observations: {
      positives: { type: [String], default: [] },
      reflections: { type: [String], default: [] },
    },
    reasons: {
      communication: { type: [String], default: [] },
      loyalty: { type: [String], default: [] },
      effort: { type: [String], default: [] },
      drama: { type: [String], default: [] },
      commitment: { type: [String], default: [] },
    },
    flags: {
      noVariance: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
    },
    visibility: {
      type: String,
      enum: ['private', 'public_anonymous'],
      default: 'private',
    },
    displayName: {
      type: String,
      required: true,
      match: /^Anonymous Employee #\d{4}$/,
    },
    voteCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    flagCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    hidden: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ owner: 1, createdAt: -1 });
reportSchema.index({ visibility: 1, hidden: 1, voteCount: -1 });
reportSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { expiresAt: { $type: 'date' } },
  }
);

reportSchema.methods.toOwnerObject = function toOwnerObject() {
  return {
    reportCode: this.reportCode,
    interviewId: this.interview.toString(),
    mode: this.mode,
    isOwner: true,
    isGuestReport: !this.owner,
    scores: {
      communication: this.scores.communication,
      loyalty: this.scores.loyalty,
      effort: this.scores.effort,
      drama: this.scores.drama,
      commitment: this.scores.commitment,
      overall: this.scores.overall,
    },
    classification: {
      code: this.classification.code,
      label: this.classification.label,
      rangeVersion: this.classification.rangeVersion,
    },
    verdict: {
      code: this.verdict.code,
      text: this.verdict.text,
    },
    comments: {
      communication: this.comments.communication,
      loyalty: this.comments.loyalty,
      effort: this.comments.effort,
      drama: this.comments.drama,
      commitment: this.comments.commitment,
    },
    observations: {
      positives: this.observations?.positives || [],
      reflections: this.observations?.reflections || [],
    },
    visibility: this.visibility,
    displayName: this.displayName,
    voteCount: this.voteCount,
    createdAt: this.createdAt,
    disclaimer: REPORT_DISCLAIMER,
  };
};

reportSchema.methods.toPublicObject = function toPublicObject() {
  return {
    reportCode: this.reportCode,
    mode: this.mode,
    isOwner: false,
    scores: {
      communication: this.scores.communication,
      loyalty: this.scores.loyalty,
      effort: this.scores.effort,
      drama: this.scores.drama,
      commitment: this.scores.commitment,
      overall: this.scores.overall,
    },
    classification: {
      code: this.classification.code,
      label: this.classification.label,
      rangeVersion: this.classification.rangeVersion,
    },
    verdict: {
      code: this.verdict.code,
      text: this.verdict.text,
    },
    comments: {
      communication: this.comments.communication,
      loyalty: this.comments.loyalty,
      effort: this.comments.effort,
      drama: this.comments.drama,
      commitment: this.comments.commitment,
    },
    observations: {
      positives: this.observations?.positives || [],
      reflections: this.observations?.reflections || [],
    },
    visibility: this.visibility,
    displayName: this.displayName,
    voteCount: this.voteCount,
    createdAt: this.createdAt,
    disclaimer: REPORT_DISCLAIMER,
  };
};

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
