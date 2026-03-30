"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnail(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, thumbnail, isPublished }),
      });

      const json = await res.json();
      if (json.success) {
        router.push(`/admin/courses/${json.data._id}`);
      } else {
        setError(json.error || "Failed to create course");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <Link
        href="/admin/courses"
        className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] flex items-center gap-1 mb-4"
      >
        <ArrowLeft size={12} /> Courses
      </Link>
      <h1 className="text-xl font-bold mb-6">New Course</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-sm text-[var(--color-destructive)] bg-[var(--color-destructive)]/10 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            required
            placeholder="e.g., Data Structures & Algorithms"
            id="course-title-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="textarea"
            required
            placeholder="Brief description of the course..."
            id="course-description-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Thumbnail</label>
          <div className="space-y-3">
            <input
              type="url"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              className="input"
              placeholder="https://... (Image URL)"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[var(--color-muted-foreground)] shrink-0">OR UPLOAD:</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="input flex-1 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[var(--color-primary)]/10 file:text-[var(--color-primary)] hover:file:bg-[var(--color-primary)]/20 cursor-pointer"
              />
            </div>
            {thumbnail && (
              <img src={thumbnail} alt="Preview" className="w-24 h-16 object-cover rounded-md shadow-sm border border-[var(--color-border)]" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isPublished"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded"
          />
          <label htmlFor="isPublished" className="text-sm">
            Publish immediately
          </label>
        </div>

        <div className="flex gap-2 pt-2">
          <button type="submit" className="btn btn-primary" disabled={saving} id="create-course-btn">
            {saving ? "Creating..." : "Create Course"}
          </button>
          <Link href="/admin/courses" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
