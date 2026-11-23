"use client";
import { poppins } from "@/app/fonts";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MdOutlinePrivacyTip } from "react-icons/md";
import { LiaFileContractSolid } from "react-icons/lia";
import { RiCustomerService2Fill } from "react-icons/ri";
import { TbClock24 } from "react-icons/tb";

const authPaths = [
  "login",
  "register",
  "forgot-password",
  "onboarding",
  "reset-password",
  "dashboard",
  "login-admin",
  "admin"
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
      className={`bg-(--background) px-4 lg:px-8 w-full py-4 flex border-t border-gray-200 flex-col-reverse items-center gap-3 text-center text-sm lg:flex-row lg:justify-between lg:text-left ${poppins.className}`}
    >
        <p className="text-gray-500">
          © {date.getFullYear()} Pharminfo. All rights reserved.
        </p>

      <nav className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <Link href="/open_pharmacies" prefetch={false} className="hover:text-(--tertiary) px-2 py-1 flex items-center gap-1"><TbClock24 />Open Pharmacies Now</Link>
        <Link href="/privacy-policy" prefetch={false} className="hover:text-(--tertiary) px-2 py-1 flex items-center gap-1"><MdOutlinePrivacyTip />Privacy policy</Link>
        <Link href="/terms-of-use" prefetch={false} className="hover:text-(--tertiary) px-2 py-1 flex items-center gap-1"><LiaFileContractSolid />Terms of use</Link>
        <Link href="/contact" prefetch={false} className="hover:text-(--tertiary) px-2 py-1 flex items-center gap-1"><RiCustomerService2Fill />Contact Us</Link>
      </nav>
    </footer>
  );
};

export default Footer;
