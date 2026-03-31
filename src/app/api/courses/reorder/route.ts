import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Course from "@/models/Course";
import { auth } from "@/lib/auth";

// PUT /api/courses/reorder
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    await dbConnect();
    const { orderedIds } = await req.json();

    if (!Array.isArray(orderedIds)) {
      return NextResponse.json(
        { success: false, error: "orderedIds array is required" },
        { status: 400 }
      );
    }

    const updates = orderedIds.map((id: string, index: number) =>
      Course.findByIdAndUpdate(id, { order: index })
    );
    await Promise.all(updates);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/courses/reorder error:", error);
    return NextResponse.json({ success: false, error: "Failed to reorder courses" }, { status: 500 });
  }
}
