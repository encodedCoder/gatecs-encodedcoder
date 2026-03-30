"use client";

import Link from "next/link";
import { BookOpen, Users, PlusCircle } from "lucide-react";
import { useState, useEffect } from "react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ courses: 0, users: 0 });

  useEffect(() => {
    async function loadStats() {
      try {
        const [coursesRes, usersRes] = await Promise.all([
          fetch("/api/courses"),
          fetch("/api/users"),
        ]);
        const coursesJson = await coursesRes.json();
        const usersJson = await usersRes.json();
        setStats({
          courses: coursesJson.data?.length || 0,
          users: usersJson.data?.length || 0,
        });
      } catch {
        // silent
      }
    }
    loadStats();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            Manage courses, content, and users
          </p>
        </div>
        <Link href="/admin/courses/new" className="btn btn-primary" id="new-course-btn">
          <PlusCircle size={16} />
          New Course
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
              <BookOpen size={20} className="text-[var(--color-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.courses}</p>
              <p className="text-sm text-[var(--color-muted-foreground)]">Courses</p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--color-success)]/10 flex items-center justify-center">
              <Users size={20} className="text-[var(--color-success)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.users}</p>
              <p className="text-sm text-[var(--color-muted-foreground)]">Users</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/courses"
          className="card p-4 flex items-center gap-3 hover:border-[var(--color-primary)] transition-colors"
          id="manage-courses-link"
        >
          <BookOpen size={18} className="text-[var(--color-primary)]" />
          <div>
            <p className="font-medium text-sm">Manage Courses</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">Create, edit, delete</p>
          </div>
        </Link>
        <Link
          href="/admin/courses/new"
          className="card p-4 flex items-center gap-3 hover:border-[var(--color-primary)] transition-colors"
        >
          <PlusCircle size={18} className="text-[var(--color-primary)]" />
          <div>
            <p className="font-medium text-sm">New Course</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">Add course content</p>
          </div>
        </Link>
        <Link
          href="/admin/users"
          className="card p-4 flex items-center gap-3 hover:border-[var(--color-primary)] transition-colors"
          id="manage-users-link"
        >
          <Users size={18} className="text-[var(--color-primary)]" />
          <div>
            <p className="font-medium text-sm">View Users</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">Registered users</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
