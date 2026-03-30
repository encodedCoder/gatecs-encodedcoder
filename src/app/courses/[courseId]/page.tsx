"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Header from "@/components/layout/Header";
import VideoPlayer from "@/components/lecture/VideoPlayer";
import MarkdownRenderer from "@/components/lecture/MarkdownRenderer";
import CommentSection from "@/components/comments/CommentSection";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  Paperclip,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface Lecture {
  _id: string;
  title: string;
  type: "video" | "markdown";
  youtubeUrl?: string;
  markdownContent?: string;
  order: number;
  attachments?: { _id: string; fileName: string; fileUrl: string; fileSize: number }[];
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
  sections: Section[];
}

interface ProgressItem {
  lectureId: string;
  completed: boolean;
  lastVisitedAt: string;
}

export default function CourseDashboard() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  // Fetch course data
  useEffect(() => {
    async function load() {
      try {
        const [courseRes, progressRes] = await Promise.all([
          fetch(`/api/courses/${courseId}`),
          session?.user ? fetch(`/api/progress?courseId=${courseId}`) : null,
        ]);

        const courseJson = await courseRes.json();
        if (courseJson.success) {
          setCourse(courseJson.data);

          // Expand all sections by default
          const sectionIds = new Set<string>(
            courseJson.data.sections.map((s: Section) => s._id)
          );
          setExpandedSections(sectionIds);
        }

        if (progressRes) {
          const progressJson = await progressRes.json();
          if (progressJson.success) setProgress(progressJson.data);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [courseId, session]);

  // Set active lecture from URL or last visited or first lecture
  useEffect(() => {
    if (!course) return;

    const lectureParam = searchParams.get("lecture");
    const allLectures = course.sections.flatMap((s) => s.lectures);

    if (lectureParam) {
      const found = allLectures.find((l) => l._id === lectureParam);
      if (found) {
        setActiveLecture(found);
        return;
      }
    }

    // Resume from last visited
    if (progress.length > 0) {
      const sorted = [...progress].sort(
        (a, b) =>
          new Date(b.lastVisitedAt).getTime() - new Date(a.lastVisitedAt).getTime()
      );
      const lastLecture = allLectures.find((l) => l._id === sorted[0].lectureId);
      if (lastLecture) {
        setActiveLecture(lastLecture);
        return;
      }
    }

    // Default to first lecture
    if (allLectures.length > 0) {
      setActiveLecture(allLectures[0]);
    }
  }, [course, searchParams, progress]);

  // Track progress when viewing a lecture
  const trackProgress = useCallback(
    async (lectureId: string, completed: boolean) => {
      if (!session?.user) return;
      try {
        await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lectureId, completed }),
        });

        setProgress((prev) => {
          const existing = prev.findIndex((p) => p.lectureId === lectureId);
          const newItem: ProgressItem = {
            lectureId,
            completed,
            lastVisitedAt: new Date().toISOString(),
          };
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = newItem;
            return updated;
          }
          return [...prev, newItem];
        });
      } catch {
        // silent
      }
    },
    [session]
  );

  // Track visit on lecture change
  useEffect(() => {
    if (activeLecture) {
      const existing = progress.find((p) => p.lectureId === activeLecture._id);
      trackProgress(activeLecture._id, existing?.completed || false);
    }
  }, [activeLecture?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  };

  const isCompleted = (lectureId: string) =>
    progress.some((p) => p.lectureId === lectureId && p.completed);

  const toggleComplete = (lectureId: string) => {
    const current = isCompleted(lectureId);
    trackProgress(lectureId, !current);
  };

  // Calculate total progress
  const totalLectures = course?.sections.reduce(
    (sum, s) => sum + s.lectures.length,
    0
  ) || 0;
  const completedLectures = progress.filter((p) => p.completed).length;
  const progressPercent =
    totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

  if (loading) {
    return (
      <>
        <Header />
        <div className="flex-1 flex">
          <div className="w-72 border-r border-[var(--color-border)] p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-8 w-full" />
            ))}
          </div>
          <div className="flex-1 p-6 space-y-4">
            <div className="skeleton h-8 w-64" />
            <div className="skeleton aspect-video w-full max-w-3xl" />
          </div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Course not found</h2>
            <Link href="/" className="text-[var(--color-primary)] hover:underline">
              ← Back to courses
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 57px)" }}>
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-72 lg:w-80" : "w-0"
          } transition-all duration-200 border-r border-[var(--color-border)] bg-[var(--color-sidebar)] overflow-hidden shrink-0`}
        >
          <div className="w-72 lg:w-80 h-full flex flex-col">
            {/* Sidebar header */}
            <div className="p-4 border-b border-[var(--color-sidebar-border)]">
              <Link
                href="/"
                className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] flex items-center gap-1 mb-2 transition-colors"
              >
                <ArrowLeft size={12} /> All Courses
              </Link>
              <h2 className="font-semibold text-sm line-clamp-2">{course.title}</h2>

              {/* Progress bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)] mb-1">
                  <span>
                    {completedLectures}/{totalLectures} completed
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="h-1.5 bg-[var(--color-muted)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-success)] rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Sections + Lectures */}
            <div className="flex-1 overflow-y-auto py-2">
              {course.sections.map((section) => (
                <div key={section._id}>
                  <button
                    onClick={() => toggleSection(section._id)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium hover:bg-[var(--color-sidebar-accent)] transition-colors"
                    id={`section-${section._id}`}
                  >
                    {expandedSections.has(section._id) ? (
                      <ChevronDown size={14} className="shrink-0 text-[var(--color-muted-foreground)]" />
                    ) : (
                      <ChevronRight size={14} className="shrink-0 text-[var(--color-muted-foreground)]" />
                    )}
                    <span className="text-left truncate">{section.title}</span>
                    <span className="ml-auto text-xs text-[var(--color-muted-foreground)] shrink-0">
                      {section.lectures.filter((l) => isCompleted(l._id)).length}/
                      {section.lectures.length}
                    </span>
                  </button>

                  {expandedSections.has(section._id) && (
                    <div className="pb-1">
                      {section.lectures.map((lecture) => (
                        <button
                          key={lecture._id}
                          onClick={() => setActiveLecture(lecture)}
                          className={`w-full flex items-center gap-2 pl-8 pr-4 py-2 text-sm transition-colors ${
                            activeLecture?._id === lecture._id
                              ? "bg-[var(--color-sidebar-accent)] text-[var(--color-primary)] font-medium"
                              : "text-[var(--color-sidebar-foreground)] hover:bg-[var(--color-sidebar-accent)]"
                          }`}
                          id={`lecture-${lecture._id}`}
                        >
                          {isCompleted(lecture._id) ? (
                            <CheckCircle2 size={14} className="text-[var(--color-success)] shrink-0" />
                          ) : (
                            <Circle size={14} className="text-[var(--color-muted-foreground)] shrink-0" />
                          )}
                          {lecture.type === "video" ? (
                            <PlayCircle size={14} className="shrink-0" />
                          ) : (
                            <FileText size={14} className="shrink-0" />
                          )}
                          <span className="truncate text-left">{lecture.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          {/* Toolbar */}
          <div className="sticky top-0 z-10 bg-[var(--color-background)]/80 backdrop-blur-md border-b border-[var(--color-border)] px-4 py-2 flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="btn btn-ghost p-2"
              aria-label="Toggle sidebar"
              id="toggle-sidebar"
            >
              {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </button>

            {activeLecture && (
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <h2 className="font-medium text-sm truncate">{activeLecture.title}</h2>
                <button
                  onClick={() => toggleComplete(activeLecture._id)}
                  className={`btn btn-sm shrink-0 ${
                    isCompleted(activeLecture._id)
                      ? "bg-[var(--color-success)] text-white"
                      : "btn-secondary"
                  }`}
                  id="toggle-complete-btn"
                >
                  {isCompleted(activeLecture._id) ? (
                    <>
                      <CheckCircle2 size={14} /> Completed
                    </>
                  ) : (
                    <>
                      <Circle size={14} /> Mark Complete
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Lecture content */}
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
            {activeLecture ? (
              <div className="animate-in">
                {activeLecture.type === "video" && activeLecture.youtubeUrl && (
                  <VideoPlayer
                    youtubeUrl={activeLecture.youtubeUrl}
                    title={activeLecture.title}
                  />
                )}

                {activeLecture.type === "markdown" && activeLecture.markdownContent && (
                  <MarkdownRenderer content={activeLecture.markdownContent} />
                )}

                {/* Attachments */}
                {activeLecture.attachments && activeLecture.attachments.length > 0 && (
                  <div className="mt-6 p-4 bg-[var(--color-muted)] rounded-lg">
                    <h3 className="font-medium text-sm flex items-center gap-2 mb-3">
                      <Paperclip size={14} /> Attachments
                    </h3>
                    <div className="space-y-2">
                      {activeLecture.attachments.map((att) => (
                        <a
                          key={att._id}
                          href={att.fileUrl}
                          download
                          className="flex items-center gap-2 text-sm text-[var(--color-primary)] hover:underline"
                        >
                          <Download size={14} />
                          {att.fileName}
                          <span className="text-xs text-[var(--color-muted-foreground)]">
                            ({(att.fileSize / 1024).toFixed(0)} KB)
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments */}
                <CommentSection lectureId={activeLecture._id} />
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-[var(--color-muted-foreground)]">
                  Select a lecture from the sidebar to begin.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
