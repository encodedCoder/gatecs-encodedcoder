"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

interface CourseCardProps {
  course: {
    _id: string;
    title: string;
    description: string;
    thumbnail?: string;
  };
  progress?: number;
}

export default function CourseCard({ course, progress }: CourseCardProps) {
  return (
    <Link href={`/courses/${course._id}`} id={`course-card-${course._id}`}>
      <div className="card group cursor-pointer h-full flex flex-col">
        {/* Thumbnail */}
        <div className="aspect-video bg-[var(--color-muted)] flex items-center justify-center overflow-hidden">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          ) : (
            <BookOpen size={40} className="text-[var(--color-muted-foreground)]" />
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-base mb-1 group-hover:text-[var(--color-primary)] transition-colors">
            {course.title}
          </h3>
          <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2 flex-1">
            {course.description}
          </p>

          {/* Progress bar */}
          {progress !== undefined && progress > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)] mb-1">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 bg-[var(--color-muted)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--color-primary)] rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
