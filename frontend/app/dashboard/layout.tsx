import "@/app/globals.css";
import SideBar from '@/components/SideBar';
import MobileTopBar from "@/components/nav_comps/mobile_top_bar";
import MobileBottomNav from "@/components/nav_comps/mobile_bottom_nav";
import { verfyDashboard } from '@/lib/dashboard_auth_dal';
import { redirect } from 'next/navigation';
import { Suspense } from "react";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "PHARMINFO - Dashboard",
  description: "PHARMINFO - Pharmacy Dashboard",
  icons: '/logo.png'
};


export default async function dashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const check = await verfyDashboard();
  if (!check) redirect('/login');

  return (
      <div className="flex flex-col md:flex-row">
        <SideBar route={'/login'} />
        <MobileTopBar />
        <div className="flex-1 pb-24 md:pb-0 bg-[#F8F9FA] min-w-0">
          <Suspense>
            {children}
          </Suspense>
        </div>
        <MobileBottomNav />
      </div>
  );
}