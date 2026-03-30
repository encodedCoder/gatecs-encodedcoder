import mongoose, { Schema, models } from "mongoose";
import type { IComment } from "@/types";

const CommentSchema = new Schema<IComment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lectureId: { type: Schema.Types.ObjectId, ref: "Lecture", required: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
    content: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true }
);

CommentSchema.index({ lectureId: 1, createdAt: 1 });
CommentSchema.index({ parentId: 1 });

const Comment =
  models.Comment || mongoose.model<IComment>("Comment", CommentSchema);
export default Comment;
