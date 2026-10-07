import Link from "next/link";
import SideLogo from "./nav_comps/Logo";
import SearchInput from "./SearchInput";

const Nav = () => {
  return (
    <nav className="border-b border-(--borders) bg-(--background) px-6 lg:px-8">
      <div className="flex min-h-18 items-center gap-4">
        <Link href="/" aria-label="PHARMINFO home" className="shrink-0">
          <SideLogo className="flex items-center justify-center select-none" />
        </Link>

        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-3 sm:gap-5">
          <SearchInput className="max-w-90" />
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="rounded-[10px] px-3 py-2 text-sm font-semibold text-primary hover:bg-(--secondary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-[10px] bg-(--primary) px-3 py-2 text-sm font-semibold text-white hover:bg-(--tertiary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) sm:px-4"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
