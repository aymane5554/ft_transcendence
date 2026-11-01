"use client";

import { useState, useRef } from "react";
import PharmacyForm from "@/components/PharmacyForm";
import { useRouter } from "next/navigation";
import { inter, poppins } from "@/app/fonts";

type Props = { pharmacyRequest: "pending" | "accepted" | null };

export default function PharmacyActions({ pharmacyRequest }: Props) {
  const [showPharmacyForm, setShowPharmacyForm] = useState(false);
  const router = useRouter();
  const formRef = useRef<HTMLDivElement | null>(null);

  return (
    <>
      <div className={`${inter.className} mt-8 flex flex-col gap-4 sm:flex-row`}>
        {pharmacyRequest === "pending" ? (
          <div className={`${poppins.className} rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 font-semibold text-amber-800 shadow-sm`}>
            Your request is awaiting confirmation
          </div>
        ) : pharmacyRequest === "accepted" ? (
          <div className={`${poppins.className} rounded-2xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-lg hover:bg-emerald-800`} onClick={() => { router.push("/dashboard") }}>
            Manage your pharmacy
          </div>
        ) : pharmacyRequest === "rejected" ? (
          <div className={`${poppins.className} rounded-2xl border border-red-500 bg-red-50 px-6 py-4 font-semibold text-amber-800 shadow-sm`}>
            Unfortunatly Your request has been rejected
          </div>
        ) : (
          <button
            onClick={() => setShowPharmacyForm(true)}
            className={`${poppins.className} rounded-2xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-lg`}
          >
            List my pharmacy
          </button>
        )}
      </div>

      {showPharmacyForm && (
        <PharmacyForm showPharmacyForm={showPharmacyForm} setShowPharmacyForm={setShowPharmacyForm} />
      )}
    </>
  );
}