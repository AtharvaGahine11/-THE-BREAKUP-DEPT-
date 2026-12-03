const mongoose = require('mongoose');

const conditionSchema = new mongoose.Schema(
  {
    field: {
      type: String,
      required: true,
      enum: ['communication', 'loyalty', 'effort', 'drama', 'commitment', 'overall'],
    },
    op: {
      type: String,
      required: true,
      enum: ['gte', 'lte', 'gt', 'lt', 'eq'],
    },
    value: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const ruleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    label: { type: String, required: true, trim: true },
    conditions: { type: [conditionSchema], default: [] },
  },
  { _id: false }
);

const classificationSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      default: 'HR_MATRIX',
    },
    label: {
      type: String,
      required: true,
      trim: true,
      default: 'Official HR Classification Matrix',
    },
    rulesVersion: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },
    rules: {
      type: [ruleSchema],
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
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

classificationSchema.index({ active: 1 });

const Classification = mongoose.model('Classification', classificationSchema);

module.exports = Classification;
