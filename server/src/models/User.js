const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    suspended: {
      type: Boolean,
      default: false,
    },
    visibilityDefault: {
      type: String,
      enum: ['private', 'public_anonymous'],
      default: 'private',
    },
    prefs: {
      soundEnabled: { type: Boolean, default: false },
      reducedMotion: { type: Boolean, default: false },
    },
    stats: {
      interviewCount: { type: Number, default: 0 },
      bestScore: { type: Number, default: 0 },
      lastInterviewAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    displayName: this.displayName,
    email: this.email,
    role: this.role,
    suspended: this.suspended,
    visibilityDefault: this.visibilityDefault,
    prefs: {
      soundEnabled: Boolean(this.prefs?.soundEnabled),
      reducedMotion: Boolean(this.prefs?.reducedMotion),
    },
    stats: {
      interviewCount: this.stats?.interviewCount ?? 0,
      bestScore: this.stats?.bestScore ?? 0,
      lastInterviewAt: this.stats?.lastInterviewAt ?? null,
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

module.exports = User;
