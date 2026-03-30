import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Comment from "@/models/Comment";
import { auth } from "@/lib/auth";

// DELETE /api/comments/[commentId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { commentId } = await params;
    await dbConnect();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return NextResponse.json({ success: false, error: "Comment not found" }, { status: 404 });
    }

    const role = (session.user as Record<string, unknown>)?.role;
    if (comment.userId.toString() !== session.user.id && role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    // Delete comment and all its replies
    await Comment.deleteMany({
      $or: [{ _id: commentId }, { parentId: commentId }],
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/comments/[commentId] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete comment" }, { status: 500 });
  }
}
