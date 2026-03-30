"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Reply, Trash2, Send } from "lucide-react";

interface Comment {
  _id: string;
  content: string;
  createdAt: string;
  user: { _id: string; name: string; image?: string };
  replies?: Comment[];
}

interface CommentSectionProps {
  lectureId: string;
}

export default function CommentSection({ lectureId }: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?lectureId=${lectureId}`);
      const json = await res.json();
      if (json.success) setComments(json.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [lectureId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async (parentId?: string) => {
    const content = parentId ? replyContent : newComment;
    if (!content.trim()) return;

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lectureId, content: content.trim(), parentId }),
      });

      if (res.ok) {
        if (parentId) {
          setReplyContent("");
          setReplyTo(null);
        } else {
          setNewComment("");
        }
        fetchComments();
      }
    } catch {
      // silent 
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm("Delete this comment?")) return;
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) fetchComments();
    } catch {
      // silent
    }
  };

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => {
    const isOwner = session?.user?.id === comment.user._id;
    const isAdmin = (session?.user as Record<string, unknown>)?.role === "admin";

    return (
      <div className={`flex gap-3 ${isReply ? "ml-10 mt-3" : "mt-4"}`}>
        <div className="shrink-0">
          <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-xs font-medium">
            {comment.user.name?.[0]?.toUpperCase() || "?"}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium">{comment.user.name}</span>
            <span className="text-xs text-[var(--color-muted-foreground)]">
              {formatDate(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {comment.content}
          </p>
          <div className="flex items-center gap-3 mt-1.5">
            {!isReply && session?.user && (
              <button
                onClick={() => setReplyTo(replyTo === comment._id ? null : comment._id)}
                className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] flex items-center gap-1 transition-colors"
              >
                <Reply size={12} /> Reply
              </button>
            )}
            {(isOwner || isAdmin) && (
              <button
                onClick={() => handleDelete(comment._id)}
                className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] flex items-center gap-1 transition-colors"
              >
                <Trash2 size={12} /> Delete
              </button>
            )}
          </div>

          {/* Reply form */}
          {replyTo === comment._id && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="input text-sm"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit(comment._id)}
              />
              <button
                onClick={() => handleSubmit(comment._id)}
                className="btn btn-primary btn-sm shrink-0"
              >
                <Send size={14} />
              </button>
            </div>
          )}

          {/* Replies */}
          {comment.replies?.map((reply) => (
            <CommentItem key={reply._id} comment={reply} isReply />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-8 border-t border-[var(--color-border)] pt-6" id="comment-section">
      <h3 className="font-semibold flex items-center gap-2 mb-4">
        <MessageSquare size={18} />
        Comments ({comments.length})
      </h3>

      {/* New comment form */}
      {session?.user ? (
        <div className="flex gap-3 mb-4">
          <div className="shrink-0">
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-xs font-medium">
              {session.user.name?.[0]?.toUpperCase()}
            </div>
          </div>
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="input"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              id="new-comment-input"
            />
            <button
              onClick={() => handleSubmit()}
              className="btn btn-primary btn-sm shrink-0"
              disabled={!newComment.trim()}
              id="submit-comment-btn"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--color-muted-foreground)] mb-4">
          Sign in to leave a comment
        </p>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          {comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))}
          {comments.length === 0 && (
            <p className="text-sm text-[var(--color-muted-foreground)] text-center py-6">
              No comments yet. Be the first to share your thoughts!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
