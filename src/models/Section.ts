import mongoose, { Schema, models } from "mongoose";
import type { ISection } from "@/types";

const SectionSchema = new Schema<ISection>({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  title: { type: String, required: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

SectionSchema.index({ courseId: 1, order: 1 });

const Section =
  models.Section || mongoose.model<ISection>("Section", SectionSchema);
export default Section;
