const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedKey: {
      type: String,
      required: true,
      enum: ['A', 'B', 'C', 'D', 'SKIP'],
    },
    answeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestTokenHash: {
      type: String,
      default: null,
      index: true,
    },
    mode: {
      type: String,
      required: true,
      enum: ['quick', 'full'],
    },
    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'abandoned'],
      default: 'in_progress',
    },
    questionIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Question',
      required: true,
    },
    answers: {
      type: [answerSchema],
      default: [],
    },
    questionVersionSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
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

interviewSchema.index({ user: 1, submittedAt: -1 });
interviewSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { guestTokenHash: { $type: 'string' } },
  }
);

const Interview = mongoose.model('Interview', interviewSchema);

module.exports = Interview;
