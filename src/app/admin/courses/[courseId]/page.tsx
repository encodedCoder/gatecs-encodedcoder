"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PlusCircle,
  Trash2,
  GripVertical,
  PlayCircle,
  FileText,
  Pencil,
  Save,
  ChevronDown,
  ChevronRight,
  Upload,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface Lecture {
  _id: string;
  title: string;
  type: "video" | "markdown";
  youtubeUrl?: string;
  markdownContent?: string;
  order: number;
}

interface Section {
  _id: string;
  title: string;
  order: number;
  lectures: Lecture[];
}

interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  isPublished: boolean;
  sections: Section[];
}

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", description: "", thumbnail: "" });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // New section
  const [newSectionTitle, setNewSectionTitle] = useState("");

  // New lecture
  const [addingLecture, setAddingLecture] = useState<string | null>(null);
  const [lectureForm, setLectureForm] = useState({
    title: "",
    type: "video" as "video" | "markdown",
    youtubeUrl: "",
    markdownContent: "",
  });

  const [editingLecture, setEditingLecture] = useState<string | null>(null);
  const [editLectureForm, setEditLectureForm] = useState({
    title: "",
    type: "video" as "video" | "markdown",
    youtubeUrl: "",
    markdownContent: "",
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditForm({ ...editForm, thumbnail: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const fetchCourse = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}`);
      const json = await res.json();
      if (json.success) {
        setCourse(json.data);
        setEditForm({
          title: json.data.title,
          description: json.data.description,
          thumbnail: json.data.thumbnail || "",
        });
        setExpanded(new Set(json.data.sections.map((s: Section) => s._id)));
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [courseId]); // eslint-disable-line

  const saveCourse = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        setEditing(false);
        fetchCourse();
      }
    } catch {
      alert("Failed to save");
    }
  };

  const addSection = async () => {
    if (!newSectionTitle.trim()) return;
    try {
      const res = await fetch("/api/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, title: newSectionTitle }),
      });
      if (res.ok) {
        setNewSectionTitle("");
        fetchCourse();
      }
    } catch {
      alert("Failed to add section");
    }
  };

  const deleteSection = async (sectionId: string, title: string) => {
    if (!confirm(`Delete section "${title}" and all its lectures?`)) return;
    try {
      await fetch(`/api/sections/${sectionId}`, { method: "DELETE" });
      fetchCourse();
    } catch {
      alert("Failed to delete");
    }
  };

  const addLecture = async (sectionId: string) => {
    if (!lectureForm.title.trim()) return;
    try {
      const res = await fetch("/api/lectures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lectureForm, sectionId, courseId }),
      });
      if (res.ok) {
        setLectureForm({ title: "", type: "video", youtubeUrl: "", markdownContent: "" });
        setAddingLecture(null);
        fetchCourse();
      }
    } catch {
      alert("Failed to add lecture");
    }
  };

  const deleteLecture = async (lectureId: string) => {
    if (!confirm("Delete this lecture?")) return;
    try {
      await fetch(`/api/lectures/${lectureId}`, { method: "DELETE" });
      fetchCourse();
    } catch {
      alert("Failed to delete");
    }
  };

  const moveSection = async (sectionId: string, direction: "up" | "down") => {
    if (!course) return;
    const currentIndex = course.sections.findIndex((s) => s._id === sectionId);
    if (currentIndex === -1) return;
    if (direction === "up" && currentIndex === 0) return;
    if (direction === "down" && currentIndex === course.sections.length - 1) return;

    const newSections = [...course.sections];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    
    // Swap
    const temp = newSections[currentIndex];
    newSections[currentIndex] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    setCourse({ ...course, sections: newSections }); // optimistic

    try {
      await fetch("/api/sections/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: newSections.map((s) => s._id) }),
      });
      fetchCourse();
    } catch {
      alert("Failed to reorder sections");
    }
  };

  const moveLecture = async (sectionId: string, lectureId: string, direction: "up" | "down") => {
    if (!course) return;
    const section = course.sections.find((s) => s._id === sectionId);
    if (!section) return;

    const currentIndex = section.lectures.findIndex((l) => l._id === lectureId);
    if (currentIndex === -1) return;
    if (direction === "up" && currentIndex === 0) return;
    if (direction === "down" && currentIndex === section.lectures.length - 1) return;

    const newLectures = [...section.lectures];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    // Swap
    const temp = newLectures[currentIndex];
    newLectures[currentIndex] = newLectures[targetIndex];
    newLectures[targetIndex] = temp;

    const newSections = course.sections.map((s) => 
      s._id === sectionId ? { ...s, lectures: newLectures } : s
    );
    setCourse({ ...course, sections: newSections }); // optimistic

    try {
      await fetch("/api/lectures/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: newLectures.map((l) => l._id) }),
      });
      fetchCourse();
    } catch {
      alert("Failed to reorder lectures");
    }
  };

  const saveLecture = async (lectureId: string) => {
    try {
      const res = await fetch(`/api/lectures/${lectureId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editLectureForm),
      });
      if (res.ok) {
        setEditingLecture(null);
        fetchCourse();
      }
    } catch {
      alert("Failed to save lecture");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  if (!course) {
    return (
      <div>
        <p>Course not found</p>
        <Link href="/admin/courses" className="text-[var(--color-primary)]">
          ← Back
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/admin/courses"
        className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] flex items-center gap-1 mb-4"
      >
        <ArrowLeft size={12} /> Courses
      </Link>

      {/* Course Info */}
      <div className="card p-4 mb-6">
        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className="input font-semibold"
            />
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="textarea"
            />
            <div>
              <input
                type="url"
                value={editForm.thumbnail}
                onChange={(e) => setEditForm({ ...editForm, thumbnail: e.target.value })}
                className="input mb-3"
                placeholder="Thumbnail URL (https://...)"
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
              {editForm.thumbnail && (
                <div className="mt-3">
                  <img src={editForm.thumbnail} alt="Preview" className="w-24 h-16 object-cover rounded-md shadow-sm border border-[var(--color-border)]" />
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={saveCourse} className="btn btn-primary btn-sm">
                <Save size={14} /> Save
              </button>
              <button onClick={() => setEditing(false)} className="btn btn-secondary btn-sm">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {course.thumbnail ? (
                <img 
                  src={course.thumbnail} 
                  alt="Thumbnail preview" 
                  className="w-24 h-16 object-cover rounded shadow-sm shrink-0 border border-[var(--color-border)]" 
                />
              ) : (
                <div className="w-24 h-16 bg-[var(--color-muted)] rounded flex items-center justify-center shrink-0 border border-[var(--color-border)]">
                   <span className="text-[var(--color-muted-foreground)] text-xs font-medium tracking-wide">No Image</span>
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold">{course.title}</h1>
                <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
                  {course.description}
                </p>
              </div>
            </div>
            <button onClick={() => setEditing(true)} className="btn btn-ghost btn-sm shrink-0">
              <Pencil size={14} /> Edit
            </button>
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Sections & Lectures</h2>
      </div>

      <div className="space-y-3">
        {course.sections.map((section) => (
          <div key={section._id} className="card">
            <div className="flex items-center justify-between p-3 border-b border-[var(--color-border)]">
              <button
                onClick={() => {
                  const next = new Set(expanded);
                  if (next.has(section._id)) next.delete(section._id);
                  else next.add(section._id);
                  setExpanded(next);
                }}
                className="flex items-center gap-2 font-medium text-sm"
              >
                <GripVertical size={14} className="text-[var(--color-muted-foreground)]" />
                {expanded.has(section._id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                {section.title}
                <span className="text-xs text-[var(--color-muted-foreground)] font-normal">
                  ({section.lectures.length} lectures)
                </span>
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => moveSection(section._id, "up")}
                  className="btn btn-ghost p-1.5 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  title="Move section up"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  onClick={() => moveSection(section._id, "down")}
                  className="btn btn-ghost p-1.5 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  title="Move section down"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  onClick={() => {
                    setAddingLecture(addingLecture === section._id ? null : section._id);
                    setLectureForm({ title: "", type: "video", youtubeUrl: "", markdownContent: "" });
                  }}
                  className="btn btn-ghost p-1.5"
                  title="Add lecture"
                >
                  <PlusCircle size={14} />
                </button>
                <button
                  onClick={() => deleteSection(section._id, section.title)}
                  className="btn btn-ghost p-1.5 text-[var(--color-destructive)]"
                  title="Delete section"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {expanded.has(section._id) && (
              <div className="p-2">
                {section.lectures.map((lecture) => (
                  <div key={lecture._id} className="flex flex-col">
                    {editingLecture === lecture._id ? (
                      <div className="mt-2 p-3 bg-[var(--color-muted)] rounded-lg space-y-3 mb-2">
                        <input
                          type="text"
                          value={editLectureForm.title}
                          onChange={(e) =>
                            setEditLectureForm({ ...editLectureForm, title: e.target.value })
                          }
                          className="input"
                          placeholder="Lecture title"
                        />
                        <select
                          value={editLectureForm.type}
                          onChange={(e) =>
                            setEditLectureForm({
                              ...editLectureForm,
                              type: e.target.value as "video" | "markdown",
                            })
                          }
                          className="input"
                        >
                          <option value="video">Video (YouTube)</option>
                          <option value="markdown">Markdown</option>
                        </select>
                        {editLectureForm.type === "video" ? (
                          <input
                            type="url"
                            value={editLectureForm.youtubeUrl}
                            onChange={(e) =>
                              setEditLectureForm({ ...editLectureForm, youtubeUrl: e.target.value })
                            }
                            className="input"
                            placeholder="YouTube URL"
                          />
                        ) : (
                          <textarea
                            value={editLectureForm.markdownContent}
                            onChange={(e) =>
                              setEditLectureForm({ ...editLectureForm, markdownContent: e.target.value })
                            }
                            className="textarea"
                            placeholder="Markdown content..."
                            rows={6}
                          />
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveLecture(lecture._id)}
                            className="btn btn-primary btn-sm"
                          >
                            Save Changes
                          </button>
                          <button
                            onClick={() => setEditingLecture(null)}
                            className="btn btn-secondary btn-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-[var(--color-muted)] group">
                        <GripVertical size={12} className="text-[var(--color-muted-foreground)]" />
                        {lecture.type === "video" ? (
                          <PlayCircle size={14} className="text-[var(--color-primary)]" />
                        ) : (
                          <FileText size={14} className="text-[var(--color-accent)]" />
                        )}
                        <span className="text-sm flex-1">{lecture.title}</span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {lecture.type}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => moveLecture(section._id, lecture._id, "up")}
                            className="btn btn-ghost p-1 opacity-0 group-hover:opacity-100"
                            title="Move up"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            onClick={() => moveLecture(section._id, lecture._id, "down")}
                            className="btn btn-ghost p-1 opacity-0 group-hover:opacity-100"
                            title="Move down"
                          >
                            <ArrowDown size={12} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingLecture(lecture._id);
                              setEditLectureForm({
                                title: lecture.title,
                                type: lecture.type,
                                youtubeUrl: lecture.youtubeUrl || "",
                                markdownContent: lecture.markdownContent || "",
                              });
                            }}
                            className="btn btn-ghost p-1 opacity-0 group-hover:opacity-100 hover:text-[var(--color-primary)]"
                            title="Edit lecture"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            onClick={() => deleteLecture(lecture._id)}
                            className="btn btn-ghost p-1 opacity-0 group-hover:opacity-100 text-[var(--color-destructive)]"
                            title="Delete lecture"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {section.lectures.length === 0 && addingLecture !== section._id && (
                  <p className="text-xs text-[var(--color-muted-foreground)] text-center py-3">
                    No lectures yet
                  </p>
                )}

                {/* Add lecture form */}
                {addingLecture === section._id && (
                  <div className="mt-2 p-3 bg-[var(--color-muted)] rounded-lg space-y-3">
                    <input
                      type="text"
                      value={lectureForm.title}
                      onChange={(e) =>
                        setLectureForm({ ...lectureForm, title: e.target.value })
                      }
                      className="input"
                      placeholder="Lecture title"
                    />
                    <select
                      value={lectureForm.type}
                      onChange={(e) =>
                        setLectureForm({
                          ...lectureForm,
                          type: e.target.value as "video" | "markdown",
                        })
                      }
                      className="input"
                    >
                      <option value="video">Video (YouTube)</option>
                      <option value="markdown">Markdown</option>
                    </select>
                    {lectureForm.type === "video" ? (
                      <input
                        type="url"
                        value={lectureForm.youtubeUrl}
                        onChange={(e) =>
                          setLectureForm({ ...lectureForm, youtubeUrl: e.target.value })
                        }
                        className="input"
                        placeholder="YouTube URL"
                      />
                    ) : (
                      <textarea
                        value={lectureForm.markdownContent}
                        onChange={(e) =>
                          setLectureForm({ ...lectureForm, markdownContent: e.target.value })
                        }
                        className="textarea"
                        placeholder="Markdown content..."
                        rows={6}
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => addLecture(section._id)}
                        className="btn btn-primary btn-sm"
                      >
                        Add Lecture
                      </button>
                      <button
                        onClick={() => setAddingLecture(null)}
                        className="btn btn-secondary btn-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add section */}
      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={newSectionTitle}
          onChange={(e) => setNewSectionTitle(e.target.value)}
          className="input flex-1"
          placeholder="New section title..."
          onKeyDown={(e) => e.key === "Enter" && addSection()}
          id="new-section-input"
        />
        <button onClick={addSection} className="btn btn-secondary btn-sm" id="add-section-btn">
          <PlusCircle size={14} /> Add Section
        </button>
      </div>
    </div>
  );
}
