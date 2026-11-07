import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Open Pharmacies",
  description:
    "Find open pharmacies near you and check their locations and availability.",
};

export default function OpenPharmaciesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
