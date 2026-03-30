import mongoose, { Schema, models } from "mongoose";
import type { ICourse } from "@/types";

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    thumbnail: { type: String, default: "" },
    isPublished: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CourseSchema.index({ title: "text", description: "text" });
CourseSchema.index({ slug: 1 }, { unique: true });
CourseSchema.index({ isPublished: 1, order: 1 });

const Course = models.Course || mongoose.model<ICourse>("Course", CourseSchema);
export default Course;
