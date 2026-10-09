"use client";
import { poppins } from "@/app/fonts";
import { usePathname } from "next/navigation";
import Link from "next/link";

const authPaths = [
  "login",
  "register",
  "forgot-password",
  "onbroading",
  "reset-password",
  "dashboard"
];

const date = new Date();

const Footer = () => {
  const pathname = usePathname();
  const arr = pathname.split("/");
  for (const e in arr)
  {
    if (authPaths.includes(arr[e])) return null;
  }

  return (
    <footer
      className={`bg-(--background) px-4 lg:px-8 w-full py-4 flex flex-col-reverse items-center gap-3 text-center text-sm lg:flex-row lg:justify-between lg:text-left ${poppins.className}`}
    >
        <p className="text-gray-500">
          © {date.getFullYear()} Pharminfo. All rights reserved.
        </p>

      <nav className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <Link href="#" className="hover:text-(--tertiary) px-2 py-1">Open Pharmacies Now</Link>
        <Link href="#" className="hover:text-(--tertiary) px-2 py-1">Contact Us</Link>
        <Link href="#" className="hover:text-(--tertiary) px-2 py-1">Privacy policy</Link>
        <Link href="#" className="hover:text-(--tertiary) px-2 py-1">Terms of use</Link>
      </nav>
    </footer>
  );
};

export default Footer;
