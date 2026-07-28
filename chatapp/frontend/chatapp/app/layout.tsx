import type { Metadata } from "next";
import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 , backgroundColor: "#f0f0f0", fontFamily: "Arial, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
