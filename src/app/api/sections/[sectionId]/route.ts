import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Section from "@/models/Section";
import Lecture from "@/models/Lecture";
import Comment from "@/models/Comment";
import Attachment from "@/models/Attachment";
import { auth } from "@/lib/auth";

// PUT /api/sections/[sectionId]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const { sectionId } = await params;
    await dbConnect();
    const body = await req.json();

    const section = await Section.findByIdAndUpdate(sectionId, body, { new: true }).lean();
    if (!section) {
      return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: section });
  } catch (error) {
    console.error("PUT /api/sections/[sectionId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to update section" }, { status: 500 });
  }
}

// DELETE /api/sections/[sectionId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ sectionId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const { sectionId } = await params;
    await dbConnect();

    const lectures = await Lecture.find({ sectionId }).lean();
    const lectureIds = lectures.map((l) => l._id);

    await Promise.all([
      Comment.deleteMany({ lectureId: { $in: lectureIds } }),
      Attachment.deleteMany({ lectureId: { $in: lectureIds } }),
      Lecture.deleteMany({ sectionId }),
      Section.findByIdAndDelete(sectionId),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/sections/[sectionId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete section" }, { status: 500 });
  }
}
