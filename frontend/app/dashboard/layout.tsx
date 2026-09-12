import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SideBar from './ui/SideBar';
import MobileTopBar from "./ui/nav_comps/mobile_top_bar";
import MobileBottomNav from "./ui/nav_comps/mobile_bottom_nav";
import { verfyDashboard } from '../../lib/dal';
import { redirect } from 'next/navigation';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export default async function dashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const check = await verfyDashboard();
  if (!check) redirect('/login');

  return (
      <>
        <SideBar />
        <MobileTopBar />
        <div className="flex-1 pb-24 md:pb-0 bg-[#F8F9FA]">
            {children}
            </div>
        <MobileBottomNav />
      </>
  );
}