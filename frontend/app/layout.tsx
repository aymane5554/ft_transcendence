import type { Metadata } from "next"
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import "./globals.css"

export const metadata: Metadata = {
  title: "PHARMINFO",
  description: "PHARMINFO",
  icons: '@/public/logo.png'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased`}
    >
      <body className="min-h-full flex flex-col md:flex-row overflow-x-hidden">
        {children}
        <ToastContainer position="top-right" />
      </body>
    </html>
  );
}
