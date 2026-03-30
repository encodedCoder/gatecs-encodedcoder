import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Lecture from "@/models/Lecture";
import Comment from "@/models/Comment";
import Attachment from "@/models/Attachment";
import { auth } from "@/lib/auth";

// GET /api/lectures/[lectureId]
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ lectureId: string }> }
) {
  try {
    const { lectureId } = await params;
    await dbConnect();

    const lecture = await Lecture.findById(lectureId).lean();
    if (!lecture) {
      return NextResponse.json({ success: false, error: "Lecture not found" }, { status: 404 });
    }

    const attachments = await Attachment.find({ lectureId }).lean();

    return NextResponse.json({
      success: true,
      data: { ...lecture, attachments },
    });
  } catch (error) {
    console.error("GET /api/lectures/[lectureId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch lecture" }, { status: 500 });
  }
}

// PUT /api/lectures/[lectureId]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ lectureId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const { lectureId } = await params;
    await dbConnect();
    const body = await req.json();

    const lecture = await Lecture.findByIdAndUpdate(lectureId, body, { new: true }).lean();
    if (!lecture) {
      return NextResponse.json({ success: false, error: "Lecture not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: lecture });
  } catch (error) {
    console.error("PUT /api/lectures/[lectureId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to update lecture" }, { status: 500 });
  }
}

// DELETE /api/lectures/[lectureId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ lectureId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const { lectureId } = await params;
    await dbConnect();

    await Promise.all([
      Comment.deleteMany({ lectureId }),
      Attachment.deleteMany({ lectureId }),
      Lecture.findByIdAndDelete(lectureId),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/lectures/[lectureId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete lecture" }, { status: 500 });
  }
}
