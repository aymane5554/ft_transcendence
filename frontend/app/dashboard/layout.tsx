import "./globals.css";
import SideBar from '@/components/SideBar';
import MobileTopBar from "@/components/nav_comps/mobile_top_bar";
import MobileBottomNav from "@/components/nav_comps/mobile_bottom_nav";
import { verfyDashboard } from '@/lib/dal';
import { redirect } from 'next/navigation';
import { Suspense } from "react";


export default async function dashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const check = await verfyDashboard();
  if (!check) redirect('/login');

  return (
      <div className="flex flex-col md:flex-row">
        <SideBar />
        <MobileTopBar />
        <div className="flex-1 pb-24 md:pb-0 bg-[#F8F9FA]">
          <Suspense>
            {children}
          </Suspense>
        </div>
        <MobileBottomNav />
      </div>
  );
}