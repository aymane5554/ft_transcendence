"use client";

import Link from "next/link";
import SideLogo from "./nav_comps/Logo";
import SearchInput from "./SearchInput";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { set_toast } from "./toast";
import ProfileMenu from "./profileMenu";

const authPaths = [
  "login",
  "register",
  "forgot-password",
  "onbroading",
  "reset-password",
  "dashboard"
];

const Nav = () => {
  const pathname = usePathname();
  const arr = pathname.split("/");
  for (const e in arr)
  {
    if (authPaths.includes(arr[e])) return null;
  }

  return (
    <nav className="border-b border-(--borders) bg-(--background) px-6 lg:px-8">
      <div className="flex min-h-18 items-center gap-4">
        <div className="flex flex-1 justify-start">
          <Link href="/" aria-label="PHARMINFO home" className="shrink-0">
            <SideLogo className="flex items-center justify-center select-none" />
          </Link>
        </div>

        <SearchInput className="w-full max-w-90" />

        <div className="flex flex-1 items-center justify-end gap-2">
          <ProfileState />
        </div>
      </div>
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
        const data = await res.json();
        if (res.ok) {
          setUserState("authenticated");
          return;
        } else {
          setUserState("guest");
          return;
        }
      } catch (error) {
        set_toast("something went wrong", 0);
      }
    };
    fetchUserState();
  }, []);
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_HOME_BACKEND}/api/home`,
          {
            credentials: "include",
          },
        );
        const data = await res.json();
        if (!res.ok) {
          set_toast("error from the navbar", 0);
          return;
        }
        setUserRole(data.userRole);
        setPharmacyRequest(data.pharmacyRequest);
        console.log(userRole, pharmacyRequest);
      } catch {}
    };
    fetchHomeData();
  }, []);
  if (!userState) return null;
  if (userState == "guest") {
    return (
      <>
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
      </>
    );
  }
  if (userState == "authenticated")
    return (
      <ProfileMenu pharmacyRequest={pharmacyRequest} userRole={userRole} />
    );
}

export default Nav;
