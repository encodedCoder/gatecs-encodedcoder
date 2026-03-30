import mongoose, { Schema, models } from "mongoose";
import type { IAttachment } from "@/types";

const AttachmentSchema = new Schema<IAttachment>({
  lectureId: { type: Schema.Types.ObjectId, ref: "Lecture", required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: Number, required: true },
  mimeType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

AttachmentSchema.index({ lectureId: 1 });

const Attachment =
  models.Attachment ||
  mongoose.model<IAttachment>("Attachment", AttachmentSchema);
export default Attachment;
