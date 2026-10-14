import { poppins } from "@/app/fonts";
import { LiaDirectionsSolid, LiaPhoneSolid } from "react-icons/lia";
import Link from "next/link";


export default function PharmacyCard() {
  return (
    <div className="flex w-full flex-col border border-gray-200 rounded-2xl">
      <div className="flex flex-col gap-2 px-4 pt-4 pr-8">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-700">
            Open now
          </span>
        </div>

        <h3 className={`${poppins.className} text-lg font-semibold`}>
          Pharmacie Centrale
        </h3>

        <p className={`${poppins.className} flex items-center gap-1 text-sm text-(--tertiary)`}>
          <span className="text-lg">•</span>
          closes in 2h00min
        </p>
      </div>

      <a
        href="tel:+212523490000"
        className="mx-4 mt-3 flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 transition hover:bg-gray-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-white text-lg text-(--tertiary) shadow-sm">
          <LiaPhoneSolid />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] text-gray-500">Phone</span>
          <span className={`${poppins.className} text-sm font-medium text-gray-900`}>
            05 23 49 00 00
          </span>
        </span>
      </a>

      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 p-4">
        <Link
          href="/pharmacies/1"
          className="flex-1 rounded-xl bg-(--tertiary) px-3 py-2 text-center text-sm font-medium text-white transition hover:opacity-80"
        >
          Profile
        </Link>
        <a
          href="https://www.google.com/maps/dir/?api=1&destination=32.88,-6.91"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-(--tertiary) bg-white px-3 py-2 text-sm font-medium text-(--tertiary) transition hover:opacity-80"
        >
          <LiaDirectionsSolid className="text-base" />
          Directions
        </a>
      </div>
    </div>
  );
}