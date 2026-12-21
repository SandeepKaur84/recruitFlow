import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },

    role: {
      type: String,
      enum: ['user', 'recruiter', 'admin'],
      required: true,
      default: 'user',
    },

    skills: { type: [String], default: [] },

    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },

    isCurrentlyHired: { type: Boolean, default: false },
    currentCompany: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    currentJobTitle: { type: String, default: '' },
    hiredAt: { type: Date, default: null },

    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default model('User', userSchema);