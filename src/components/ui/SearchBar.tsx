"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ courses: any[]; lectures: any[] }>({
    courses: [],
    lectures: [],
  });
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults({ courses: [], lectures: [] });
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        if (json.success) {
          setResults(json.data);
          setIsOpen(true);
        }
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return (
    <div ref={ref} className="relative w-full max-w-md" id="search-bar">
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, lectures..."
          className="input pl-9 pr-8"
          id="search-input"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto animate-in">
          {loading && (
            <div className="p-4 text-center text-sm text-[var(--color-muted-foreground)]">
              Searching...
            </div>
          )}

          {!loading && results.courses.length === 0 && results.lectures.length === 0 && (
            <div className="p-4 text-center text-sm text-[var(--color-muted-foreground)]">
              No results found
            </div>
          )}

          {results.courses.length > 0 && (
            <div className="p-2">
              <div className="px-2 py-1 text-xs font-medium text-[var(--color-muted-foreground)] uppercase tracking-wider">
                Courses
              </div>
              {results.courses.map((course: any) => (
                <button
                  key={course._id}
                  onClick={() => {
                    router.push(`/courses/${course._id}`);
                    setIsOpen(false);
                    setQuery("");
                  }}
                  className="w-full text-left px-3 py-2 rounded-md hover:bg-[var(--color-muted)] text-sm transition-colors"
                >
                  {course.title}
                </button>
              ))}
            </div>
          )}

          {results.lectures.length > 0 && (
            <div className="p-2 border-t border-[var(--color-border)]">
              <div className="px-2 py-1 text-xs font-medium text-[var(--color-muted-foreground)] uppercase tracking-wider">
                Lectures
              </div>
              {results.lectures.map((lecture: any) => (
                <button
                  key={lecture._id}
                  onClick={() => {
                    router.push(`/courses/${lecture.courseId}?lecture=${lecture._id}`);
                    setIsOpen(false);
                    setQuery("");
                  }}
                  className="w-full text-left px-3 py-2 rounded-md hover:bg-[var(--color-muted)] text-sm transition-colors"
                >
                  <span>{lecture.title}</span>
                  <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                    {lecture.type === "video" ? "📹" : "📝"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
