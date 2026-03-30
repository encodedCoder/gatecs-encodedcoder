import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Section from "@/models/Section";
import { auth } from "@/lib/auth";

// POST /api/sections - Create section (admin)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    await dbConnect();
    const { courseId, title } = await req.json();

    if (!courseId || !title) {
      return NextResponse.json(
        { success: false, error: "courseId and title are required" },
        { status: 400 }
      );
    }

    const maxOrder = await Section.findOne({ courseId })
      .sort({ order: -1 })
      .lean();
    const order = maxOrder ? (maxOrder.order || 0) + 1 : 0;

    const section = await Section.create({ courseId, title, order });
    return NextResponse.json(
      { success: true, data: section },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/sections error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create section" },
      { status: 500 }
    );
  }
}
