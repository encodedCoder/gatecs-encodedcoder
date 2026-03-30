import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import { auth } from "@/lib/auth";

// GET /api/users - List users (admin only)
export async function GET(_req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    await dbConnect();
    const users = await User.find()
      .select("name email image role createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch users" }, { status: 500 });
  }
}
