import mongoose from "mongoose";

const { Schema, model } = mongoose;

const jobApplicationSchema = new Schema(
  {
    applicant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    coverLetter: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    adminRemark: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

jobApplicationSchema.index(
  { applicant: 1, company: 1, jobTitle: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

export default model("JobApplication", jobApplicationSchema);