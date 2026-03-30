import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Section from "@/models/Section";
import { auth } from "@/lib/auth";

// PUT /api/sections/reorder - Reorder sections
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
      Section.findByIdAndUpdate(id, { order: index })
    );
    await Promise.all(updates);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/sections/reorder error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to reorder sections" },
      { status: 500 }
    );
  }
}
