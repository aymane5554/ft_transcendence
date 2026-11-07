import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Medicines",
  description:
    "Search medicines and check their availability at nearby pharmacies.",
};

export default function ProductsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}