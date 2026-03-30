import mongoose, { Schema, models } from "mongoose";
import type { ILecture } from "@/types";

const LectureSchema = new Schema<ILecture>(
  {
    sectionId: {
      type: Schema.Types.ObjectId,
      ref: "Section",
      required: true,
    },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["video", "markdown"], required: true },
    youtubeUrl: { type: String },
    markdownContent: { type: String },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

LectureSchema.index({ sectionId: 1, order: 1 });
LectureSchema.index({ courseId: 1 });
LectureSchema.index({ title: "text", markdownContent: "text" });

const Lecture =
  models.Lecture || mongoose.model<ILecture>("Lecture", LectureSchema);
export default Lecture;
