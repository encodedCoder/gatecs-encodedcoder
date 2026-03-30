import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Progress from "@/models/Progress";
import Lecture from "@/models/Lecture";
import { auth } from "@/lib/auth";

// GET /api/progress?courseId=xxx
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const courseId = req.nextUrl.searchParams.get("courseId");

    const filter: Record<string, string> = { userId: session.user.id };
    if (courseId) filter.courseId = courseId;

    const progress = await Progress.find(filter).lean();
    return NextResponse.json({ success: true, data: progress });
  } catch (error) {
    console.error("GET /api/progress error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch progress" }, { status: 500 });
  }
}

// POST /api/progress - Mark lecture as visited/completed
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { lectureId, completed } = await req.json();

    if (!lectureId) {
      return NextResponse.json(
        { success: false, error: "lectureId is required" },
        { status: 400 }
      );
    }

    const lecture = await Lecture.findById(lectureId).lean();
    if (!lecture) {
      return NextResponse.json({ success: false, error: "Lecture not found" }, { status: 404 });
    }

    const progress = await Progress.findOneAndUpdate(
      { userId: session.user.id, lectureId },
      {
        userId: session.user.id,
        courseId: lecture.courseId,
        lectureId,
        completed: completed ?? false,
        lastVisitedAt: new Date(),
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ success: true, data: progress });
  } catch (error) {
    console.error("POST /api/progress error:", error);
    return NextResponse.json({ success: false, error: "Failed to update progress" }, { status: 500 });
  }
}
