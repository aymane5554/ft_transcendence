import type { Metadata } from "next";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import { Suspense } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "PHARMINFO",
  description: "PHARMINFO",
  icons: "/logo.png",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased`}>
      <body className="h-screen flex flex-col bg-slate-50 text-slate-900">
        <Nav />
        <Suspense>{children}</Suspense>
        <Footer />
        <ToastContainer position="top-right" />
      </body>
    </html>
  );
}
