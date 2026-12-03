const mongoose = require('mongoose');

const reportFlagSchema = new mongoose.Schema(
  {
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: ['harassment', 'personal_info', 'spam', 'other'],
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open',
    },
  },
  {
    timestamps: true,
  }
);

reportFlagSchema.index({ report: 1, reporter: 1 }, { unique: true });
reportFlagSchema.index({ status: 1, createdAt: -1 });

const ReportFlag = mongoose.model('ReportFlag', reportFlagSchema);

module.exports = ReportFlag;
