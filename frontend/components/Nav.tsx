"use client";

import Link from "next/link";
import SideLogo from "./nav_comps/Logo";
import SearchBar from "./Searchbar";
import { usePathname, redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { set_toast } from "@/utils/toast";
import ProfileMenu from "./profileMenu";
import Notif from "./Notif";

const authPaths = [
  "login",
  "register",
  "forgot-password",
  "onbroading",
  "reset-password",
  "dashboard",
  "login-admin",
  "admin"
];

const Nav = () => {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);
  const arr = pathname.split("/");
  if (arr.some((seg) => authPaths.includes(seg))) return null;

  return (
    <nav className="border-b border-(--borders) bg-(--background) px-4 sm:px-6 lg:px-8">
      <div className="flex min-h-16 items-center gap-2 sm:min-h-18 sm:gap-4">
        <div className="flex flex-1 justify-start">
          <SideLogo className="flex items-center justify-center select-none" />
        </div>
        <SearchBar className="hidden w-full max-w-90 md:block" />
        <div className="flex flex-1 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) md:hidden"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[22px]"
            >
              {searchOpen ? "close" : "search"}
            </span>
          </button>
          <ProfileState />
        </div>
      </div>
      {searchOpen && (
        <div id="mobile-search" className="pb-3 md:hidden">
          <SearchBar autoFocus />
        </div>
      )}
    </nav>
  );
};

function ProfileState() {
  const [userState, setUserState] = useState<string | null>(null);
  const [userRole, setUserRole] = useState("");
  const [pharmacyRequest, setPharmacyRequest] = useState("");

  useEffect(() => {
    const fetchUserState = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user/user_available`,
          { credentials: "include" },
        );
        if (res.ok) {
          setUserState("authenticated");
        } else {
          setUserState("guest");
        }
      } catch (error) {
        setUserState("guest");
        set_toast("error from the server", 0);
      }
    };
    fetchUserState();
  }, []);
  useEffect(() => {
    if (userState !== "authenticated") return;
    const fetchHomeData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_HOME_BACKEND}/api/home`,
          { credentials: "include" },
        );
        const data = await res.json();
        if (!res.ok) {
          set_toast("error from the navbar", 0);
          return;
        }
        setUserRole(data.userRole);
        setPharmacyRequest(data.pharmacyRequest);
      } catch {}
    };
    fetchHomeData();
  }, [userState]);
  async function handleLogout() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/logout`,
        { credentials: "include" },
      );
      const data = await res.json();
      if (!res.ok) {
        set_toast(data.error ?? data.message ?? "cant logout", 0);
        return;
      }
    } catch {
      console.log("error while trying to logout");
    }
    redirect("/login");
  }
  if (!userState) return null;
  if (userState === "guest") {
    return (
      <>
        <Link
          href="/login"
          className="whitespace-nowrap rounded-[10px] px-2 py-2 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="whitespace-nowrap rounded-[10px] bg-(--tertiary) px-3 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
        >
          Sign up
        </Link>
      </>
    );
  }

  return (
    <>
      <Notif />
      <ProfileMenu
        pharmacyRequest={pharmacyRequest}
        userRole={userRole}
        onLogout={handleLogout}
      />
    </>
  );
}

export default Nav;
