import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Course from "@/models/Course";
import Lecture from "@/models/Lecture";

// GET /api/search?q=query
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q");
    if (!q || q.trim().length < 2) {
      return NextResponse.json({ success: true, data: { courses: [], lectures: [] } });
    }

    await dbConnect();
    const regex = new RegExp(q.trim(), "i");

    const [courses, lectures] = await Promise.all([
      Course.find({
        isPublished: true,
        $or: [{ title: regex }, { description: regex }],
      })
        .limit(10)
        .lean(),
      Lecture.find({
        $or: [{ title: regex }, { markdownContent: regex }],
      })
        .limit(20)
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: { courses, lectures },
    });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json({ success: false, error: "Search failed" }, { status: 500 });
  }
}
