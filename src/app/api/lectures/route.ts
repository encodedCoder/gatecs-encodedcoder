import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Lecture from "@/models/Lecture";
import { auth } from "@/lib/auth";

// POST /api/lectures - Create lecture (admin)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    await dbConnect();
    const body = await req.json();
    const { sectionId, courseId, title, type, youtubeUrl, markdownContent } = body;

    if (!sectionId || !courseId || !title || !type) {
      return NextResponse.json(
        { success: false, error: "sectionId, courseId, title, and type are required" },
        { status: 400 }
      );
    }

    if (type === "video" && !youtubeUrl) {
      return NextResponse.json(
        { success: false, error: "youtubeUrl is required for video lectures" },
        { status: 400 }
      );
    }

    const maxOrder = await Lecture.findOne({ sectionId }).sort({ order: -1 }).lean();
    const order = maxOrder ? (maxOrder.order || 0) + 1 : 0;

    const lecture = await Lecture.create({
      sectionId,
      courseId,
      title,
      type,
      youtubeUrl: youtubeUrl || "",
      markdownContent: markdownContent || "",
      order,
    });

    return NextResponse.json({ success: true, data: lecture }, { status: 201 });
  } catch (error) {
    console.error("POST /api/lectures error:", error);
    return NextResponse.json({ success: false, error: "Failed to create lecture" }, { status: 500 });
  }
}
