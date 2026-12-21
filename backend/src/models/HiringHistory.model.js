import mongoose from "mongoose";

const { Schema, model } = mongoose;

const hiringHistorySchema = new Schema(
  {
    candidate: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recruiter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    recruitmentRequest: {
      type: Schema.Types.ObjectId,
      ref: "RecruitmentRequest",
      default: null,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    hiredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default model("HiringHistory", hiringHistorySchema);