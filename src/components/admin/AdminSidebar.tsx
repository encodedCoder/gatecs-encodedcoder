"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  PlusCircle, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";

export default function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/courses", label: "Manage Courses", icon: BookOpen },
    { href: "/admin/courses/new", label: "New Course", icon: PlusCircle },
    { href: "/admin/users", label: "Users", icon: Users },
  ];

  return (
    <div 
      className={`border-r border-[var(--color-border)] bg-[var(--color-background)] transition-all duration-300 flex flex-col hidden sm:flex sticky top-14 self-start h-[calc(100vh-3.5rem)] overflow-y-auto ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="p-4 flex justify-between items-center border-b border-[var(--color-border)]">
        {!isCollapsed && <span className="font-semibold text-sm whitespace-nowrap overflow-hidden">Admin Menu</span>}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="btn btn-ghost p-1.5 mx-auto hover:bg-[var(--color-muted)]"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      
      <nav className="flex-1 p-2 space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href) && link.href !== "/admin/courses/new");
          const Icon = link.icon;
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                isActive 
                  ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium" 
                  : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              }`}
              title={isCollapsed ? link.label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!isCollapsed && <span className="text-sm whitespace-nowrap overflow-hidden">{link.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
