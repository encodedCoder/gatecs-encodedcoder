import Header from "@/components/layout/Header";
import CourseGrid from "./CourseGrid";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[var(--color-border)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
              Master{" "}
              <span className="text-[var(--color-primary)]">GATE CS</span>
            </h1>
            <p className="text-[var(--color-muted-foreground)] text-base sm:text-lg max-w-xl mx-auto">
              Focused courses, clean interface, no distractions.
              <br className="hidden sm:block" />
              Learn at your pace and track your progress.
            </p>
          </div>
        </section>

        {/* Course Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <CourseGrid />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-[var(--color-muted-foreground)]">
          Copyright © 2026 <a href="https://encodedcoder.com" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-foreground)] transition-colors">encodedCoder</a> · Suresh
        </div>
      </footer>
    </>
  );
}
