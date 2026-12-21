import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const recruitmentRequestSchema = new Schema(
  {
    recruiter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    candidate: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },

    jobTitle: { type: String, required: true, trim: true },
    requiredSkills: { type: [String], default: [] },
    message: { type: String, default: '' },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },

    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default model('RecruitmentRequest', recruitmentRequestSchema);