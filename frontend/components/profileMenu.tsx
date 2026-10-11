"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { set_toast } from "./toast";

type ProfileMenuProps = {
  onLogout?: () => void;
  userRole?: string;
  pharmacyRequest?: string;
};

export default function ProfileMenu({
  onLogout,
  userRole,
  pharmacyRequest,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profile menu"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-(--tertiary) text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-[10px] border border-(--borders) bg-(--background) py-1 shadow-lg"
        >
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm font-medium text-primary hover:bg-black/5"
          >
            View profile
          </Link>
          {userRole == "pharmacy" && pharmacyRequest == "accepted" ? (
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-primary hover:bg-black/5"
            >
              Dashboard
            </Link>
          ) : null}
          {userRole == "pharmacy" ? (
            <Link
              href="/profile/pharmacy"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-primary hover:bg-black/5"
            >
              pharmacy profile
            </Link>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
            className="block w-full px-4 py-2 text-left text-sm font-medium text-primary hover:bg-black/5"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
