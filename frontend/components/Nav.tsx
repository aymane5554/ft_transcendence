"use client";

import Link from "next/link";
import SideLogo from "./nav_comps/Logo";
import SearchInput from "./SearchInput";
import { usePathname } from "next/navigation";

const authPaths = [
  "/login",
  "/register",
  "/forgot-password",
  "/onbroading",
  "/reset-password",
];

const Nav = () => {
  const pathname = usePathname();
  if (authPaths.includes(pathname)) return null;

  return (
    <nav className="border-b border-(--borders) bg-(--background) px-6 lg:px-8">
      <div className="grid min-h-18 grid-cols-[1fr_minmax(0,22.5rem)_1fr] items-center gap-4">
        <Link
          href="/"
          aria-label="PHARMINFO home"
          className="shrink-0 justify-self-start"
        >
          <SideLogo className="flex items-center justify-center select-none" />
        </Link>

        <SearchInput className="w-full max-w-90" />

        <div className="flex shrink-0 items-center justify-end gap-2">
          <Link
            href="/login"
            className="rounded-[10px] px-3 py-2 text-sm font-semibold text-primary  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-[10px] bg-(--tertiary) px-3 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
          >
            Sign up
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
