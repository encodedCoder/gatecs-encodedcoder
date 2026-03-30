import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Course from "@/models/Course";
import Section from "@/models/Section";
import Lecture from "@/models/Lecture";
import Progress from "@/models/Progress";
import Comment from "@/models/Comment";
import Attachment from "@/models/Attachment";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/utils";

// GET /api/courses/[courseId] - Get course with sections and lectures
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    await dbConnect();

    const course = await Course.findById(courseId).lean();
    if (!course) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 }
      );
    }

    const sections = await Section.find({ courseId }).sort({ order: 1 }).lean();
    const lectures = await Lecture.find({ courseId }).sort({ order: 1 }).lean();
    const attachments = await Attachment.find({
      lectureId: { $in: lectures.map((l) => l._id) },
    }).lean();

    const sectionsWithLectures = sections.map((section) => ({
      ...section,
      lectures: lectures
        .filter((l) => l.sectionId.toString() === section._id.toString())
        .map((l) => ({
          ...l,
          attachments: attachments.filter(
            (a) => a.lectureId.toString() === l._id.toString()
          ),
        })),
    }));

    return NextResponse.json({
      success: true,
      data: { ...course, sections: sectionsWithLectures },
    });
  } catch (error) {
    console.error("GET /api/courses/[courseId] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch course" },
      { status: 500 }
    );
  }
}

// PUT /api/courses/[courseId] - Update course (admin)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    const { courseId } = await params;
    await dbConnect();
    const body = await req.json();

    if (body.title) {
      body.slug = slugify(body.title);
    }

    const course = await Course.findByIdAndUpdate(courseId, body, {
      new: true,
    }).lean();

    if (!course) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: course });
  } catch (error) {
    console.error("PUT /api/courses/[courseId] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update course" },
      { status: 500 }
    );
  }
}

// DELETE /api/courses/[courseId] - Delete course and all related data (admin)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 }
      );
    }

    const { courseId } = await params;
    await dbConnect();

    const lectures = await Lecture.find({ courseId }).lean();
    const lectureIds = lectures.map((l) => l._id);

    await Promise.all([
      Comment.deleteMany({ lectureId: { $in: lectureIds } }),
      Progress.deleteMany({ courseId }),
      Attachment.deleteMany({ lectureId: { $in: lectureIds } }),
      Lecture.deleteMany({ courseId }),
      Section.deleteMany({ courseId }),
      Course.findByIdAndDelete(courseId),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/courses/[courseId] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete course" },
      { status: 500 }
    );
  }
}
