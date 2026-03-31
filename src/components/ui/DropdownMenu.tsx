"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import { MoreVertical } from "lucide-react";

interface DropdownMenuProps {
  children: ReactNode;
  icon?: ReactNode;
}

export function DropdownMenu({ children, icon }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-ghost p-1.5 hover:bg-[var(--color-muted)] rounded-md transition-colors"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {icon || <MoreVertical size={16} />}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-40 origin-top-right rounded-md bg-[var(--color-background)] border border-[var(--color-border)] shadow-lg focus:outline-none z-50 overflow-hidden">
          <div className="py-1 flex flex-col" role="menu" onClick={() => setIsOpen(false)}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  destructive?: boolean;
}

export function DropdownMenuItem({ children, destructive, className = "", ...props }: DropdownMenuItemProps) {
  return (
    <button
      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
        destructive 
          ? "text-[var(--color-destructive)] hover:bg-[var(--color-destructive)]/10" 
          : "hover:bg-[var(--color-muted)] text-[var(--color-foreground)]"
      } ${className}`}
      role="menuitem"
      {...props}
    >
      {children}
    </button>
  );
}
