import type { Metadata } from "next";
import "react-toastify/dist/ReactToastify.css";
import "react-datepicker/dist/react-datepicker.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Suspense } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "PharmInfo - Find Medicines and Pharmacies",
    template: "%s | PharmInfo",
  },
  description: "Find medicines, check pharmacy availability, and locate nearby pharmacies with PharmInfo.",
  icons: "/logo.png",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans", inter.variable)}
    >
      <body className="h-screen max-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Nav />
        <Suspense>{children}</Suspense>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
