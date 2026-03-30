import mongoose, { Schema, models } from "mongoose";
import type { IProgress } from "@/types";

const ProgressSchema = new Schema<IProgress>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  lectureId: { type: Schema.Types.ObjectId, ref: "Lecture", required: true },
  completed: { type: Boolean, default: false },
  lastVisitedAt: { type: Date, default: Date.now },
});

ProgressSchema.index({ userId: 1, courseId: 1 });
ProgressSchema.index({ userId: 1, lectureId: 1 }, { unique: true });

const Progress =
  models.Progress || mongoose.model<IProgress>("Progress", ProgressSchema);
export default Progress;
