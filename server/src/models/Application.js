import mongoose from "mongoose";

export const applicationStatuses = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "rejected",
];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: applicationStatuses,
      default: "saved",
      required: true,
    },
    jobUrl: { type: String, trim: true },
    location: { type: String, trim: true },
    appliedAt: { type: Date },
    notes: { type: String, trim: true },
    resumeVersion: { type: String, trim: true, maxlength: 160 },
  },
  { timestamps: true },
);

export const Application = mongoose.model("Application", applicationSchema);
