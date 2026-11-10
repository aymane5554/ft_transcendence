"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { User } from "@/app/profile/page";
import { set_toast } from "@/utils/toast";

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
  const [profile, setProfile] = useState<User | null>(null);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user`,
          { credentials: "include" },
        );
        const user = await res.json();
        if (!res.ok) {
          throw new Error("Failed to fetch the user");
        }
        setProfile((currentProfile) => ({
          ...currentProfile,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          phone: user.phone,
          createdAt: user.created_at,
          enableTwoFactor: Boolean(user.enable_2fa),
          avatarId: user.avatar_id,
          city: user.city,
          region: user.region,
        }));
      } catch {
        set_toast("failed to get user info", 0);
      }
    };
    fetchUser();
  }, []);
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
  const imageSrc = !profile?.avatarId
    ? "/avatar.jpg"
    : `${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${profile?.avatarId}`;
  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-10 items-center relative justify-center rounded-full bg-(--tertiary) text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary)"
      >
        <Image
          src={imageSrc}
          alt={"profile"}
          fill
          sizes="20px, 20px"
          unoptimized={true}
          loading="eager"
          className="rounded-full object-cover"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-[10px] border border-(--borders) bg-(--background) py-1 shadow-lg"
        >
          <Link
            href="/profile"
            prefetch={false}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm font-medium text-primary hover:bg-black/5"
          >
            View profile
          </Link>
          {userRole == "pharmacy" && pharmacyRequest == "accepted" ? (
            <Link
              href="/dashboard"
              prefetch={false}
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
              prefetch={false}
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
