"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Eye, EyeOff, PlusCircle, ArrowLeft } from "lucide-react";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      const json = await res.json();
      if (json.success) setCourses(json.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDelete = async (courseId: string, title: string) => {
    if (!confirm(`Delete "${title}" and all its content? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/courses/${courseId}`, { method: "DELETE" });
      if (res.ok) fetchCourses();
    } catch {
      alert("Failed to delete course");
    }
  };

  const togglePublish = async (courseId: string, isPublished: boolean) => {
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !isPublished }),
      });
      fetchCourses();
    } catch {
      alert("Failed to update course");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link
            href="/admin"
            className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] flex items-center gap-1 mb-1"
          >
            <ArrowLeft size={12} /> Admin
          </Link>
          <h1 className="text-xl font-bold">Courses</h1>
        </div>
        <Link href="/admin/courses/new" className="btn btn-primary btn-sm">
          <PlusCircle size={14} /> New
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-16 w-full" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[var(--color-muted-foreground)]">No courses yet.</p>
          <Link href="/admin/courses/new" className="text-[var(--color-primary)] text-sm hover:underline mt-1 inline-block">
            Create your first course →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {courses.map((course) => (
            <div
              key={course._id}
              className="card p-4 flex items-center justify-between gap-4"
            >
              {course.thumbnail ? (
                <img 
                  src={course.thumbnail} 
                  alt="" 
                  className="w-16 h-12 object-cover rounded shadow-sm shrink-0" 
                />
              ) : (
                <div className="w-16 h-12 bg-gray-100 dark:bg-zinc-800 rounded flex items-center justify-center shrink-0">
                   <span className="text-[var(--color-muted-foreground)] text-[10px] font-medium tracking-wide">Thumnail</span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm truncate">{course.title}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      course.isPublished
                        ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                        : "bg-[var(--color-muted)] text-[var(--color-muted-foreground)]"
                    }`}
                  >
                    {course.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-muted-foreground)] truncate mt-0.5">
                  {course.description}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => togglePublish(course._id, course.isPublished)}
                  className="btn btn-ghost p-2"
                  title={course.isPublished ? "Unpublish" : "Publish"}
                >
                  {course.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button
                  onClick={() => router.push(`/admin/courses/${course._id}`)}
                  className="btn btn-ghost p-2"
                  title="Edit course"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDelete(course._id, course.title)}
                  className="btn btn-ghost p-2 text-[var(--color-destructive)]"
                  title="Delete course"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
