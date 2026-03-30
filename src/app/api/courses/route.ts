import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Course from "@/models/Course";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/utils";

// GET /api/courses - List all published courses (or all for admin)
export async function GET() {
  try {
    await dbConnect();
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;

    const filter = role === "admin" ? {} : { isPublished: true };
    const courses = await Course.find(filter).sort({ order: 1 }).lean();

    return NextResponse.json({ success: true, data: courses });
  } catch (error) {
    console.error("GET /api/courses error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

// POST /api/courses - Create course (admin only)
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
    const body = await req.json();
    const { title, description, thumbnail, isPublished } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: "Title and description are required" },
        { status: 400 }
      );
    }

    const slug = slugify(title);
    const existing = await Course.findOne({ slug });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A course with this title already exists" },
        { status: 409 }
      );
    }

    const maxOrder = await Course.findOne().sort({ order: -1 }).lean();
    const order = maxOrder ? (maxOrder.order || 0) + 1 : 0;

    const course = await Course.create({
      title,
      description,
      slug,
      thumbnail: thumbnail || "",
      isPublished: isPublished || false,
      order,
    });

    return NextResponse.json({ success: true, data: course }, { status: 201 });
  } catch (error) {
    console.error("POST /api/courses error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create course" },
      { status: 500 }
    );
  }
}
