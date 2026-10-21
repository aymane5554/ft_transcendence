import type { Metadata } from "next";
import "@/app/globals.css";
import SideBar from '@/components/SideBar';
import MobileTopBar from "@/components/nav_comps/mobile_top_bar";
import MobileBottomNav from "@/components/nav_comps/mobile_bottom_nav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <div className="min-h-screen h-screen flex flex-col md:flex-row overflow-x-hidden w-full">
        <SideBar route={'/login-admin'}/>
        <MobileTopBar />
        <div className="flex-1 overflow-y-auto pb-14 md:pb-0 bg-[#F8F9FA]">
            {children}
        </div>
        <MobileBottomNav />
      </div>
  );
}