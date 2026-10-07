import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavBar from "./Components/common/Navbar";

export const metadata: Metadata = {
    title: "PureApothecary",
    description: "PureApothecary",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                {/* <NavBar /> */}
                {children}
            </body>
        </html>
    );
}