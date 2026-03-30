import { Types } from "mongoose";

// ─── User ────────────────────────────────────────────────────────────────────
export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  image?: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

// ─── Course ──────────────────────────────────────────────────────────────────
export interface ICourse {
  _id: Types.ObjectId;
  title: string;
  description: string;
  slug: string;
  thumbnail?: string;
  isPublished: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Section ─────────────────────────────────────────────────────────────────
export interface ISection {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  title: string;
  order: number;
  createdAt: Date;
}

// ─── Lecture ─────────────────────────────────────────────────────────────────
export type LectureType = "video" | "markdown";

export interface ILecture {
  _id: Types.ObjectId;
  sectionId: Types.ObjectId;
  courseId: Types.ObjectId;
  title: string;
  type: LectureType;
  youtubeUrl?: string;
  markdownContent?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Progress ────────────────────────────────────────────────────────────────
export interface IProgress {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  lectureId: Types.ObjectId;
  completed: boolean;
  lastVisitedAt: Date;
}

// ─── Comment ─────────────────────────────────────────────────────────────────
export interface IComment {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  lectureId: Types.ObjectId;
  parentId?: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Attachment ──────────────────────────────────────────────────────────────
export interface IAttachment {
  _id: Types.ObjectId;
  lectureId: Types.ObjectId;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  createdAt: Date;
}

// ─── API Response helpers ────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── Populated types for frontend ────────────────────────────────────────────
export interface SectionWithLectures extends Omit<ISection, "courseId"> {
  courseId: string;
  lectures: ILecture[];
}

export interface CourseWithSections extends ICourse {
  sections: SectionWithLectures[];
}

export interface CommentWithUser extends IComment {
  user: Pick<IUser, "_id" | "name" | "image">;
  replies?: CommentWithUser[];
}
