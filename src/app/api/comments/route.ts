import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Comment from "@/models/Comment";
import { auth } from "@/lib/auth";
import mongoose from "mongoose";

// GET /api/comments?lectureId=xxx
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const lectureId = req.nextUrl.searchParams.get("lectureId");

    if (!lectureId) {
      return NextResponse.json(
        { success: false, error: "lectureId is required" },
        { status: 400 }
      );
    }

    const comments = await Comment.aggregate([
      { $match: { lectureId: new mongoose.Types.ObjectId(lectureId), parentId: null } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
          pipeline: [{ $project: { name: 1, image: 1 } }],
        },
      },
      { $unwind: "$user" },
      {
        $lookup: {
          from: "comments",
          let: { parentId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$parentId", "$$parentId"] } } },
            { $sort: { createdAt: 1 } },
            {
              $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "user",
                pipeline: [{ $project: { name: 1, image: 1 } }],
              },
            },
            { $unwind: "$user" },
          ],
          as: "replies",
        },
      },
    ]);

    return NextResponse.json({ success: true, data: comments });
  } catch (error) {
    console.error("GET /api/comments error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch comments" }, { status: 500 });
  }
}

// POST /api/comments
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { lectureId, content, parentId } = await req.json();

    if (!lectureId || !content) {
      return NextResponse.json(
        { success: false, error: "lectureId and content are required" },
        { status: 400 }
      );
    }

    if (content.length > 2000) {
      return NextResponse.json(
        { success: false, error: "Comment must be under 2000 characters" },
        { status: 400 }
      );
    }

    const comment = await Comment.create({
      userId: session.user.id,
      lectureId,
      parentId: parentId || null,
      content: content.trim(),
    });

    return NextResponse.json({ success: true, data: comment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/comments error:", error);
    return NextResponse.json({ success: false, error: "Failed to create comment" }, { status: 500 });
  }
}
