import { poppins } from "@/app/fonts";
import { LiaDirectionsSolid, LiaPhoneSolid } from "react-icons/lia";
import Link from "next/link";
import { pharmacies } from "@/app/open_pharmacies/page";
import { todayschedulepayload } from "@/app/dashboard/page";
import { useEffect, useState } from "react";


const toMin = (time: string) => {
    const [hour, min] = time.split(':').map(Number);
    return hour * 60 + min;
}

const toTime = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const min = mins % 60;

    return `${hours}H${min}mins`
}

export default function PharmacyCard({pharmacy, className, onHover}: {pharmacy: pharmacies, className?: string, onHover?: (isHovered: boolean) => void;}) {

    const [now, setNow] = useState(new Date());

    const getstatus = (schedule: todayschedulepayload | null | undefined) => {
        if (!schedule)
            return 'In Guard Duty';
        const n = now.getHours() * 60 + now.getMinutes();
        if ((schedule.morning_open && schedule.morning_close) && n >= toMin(schedule.morning_open) && n < toMin(schedule.morning_close))
            return `closes in ${toTime(toMin(schedule.morning_close) - n)}`;
        else if ((schedule.evening_open && schedule.evening_close) && n >= toMin(schedule.evening_open) && n < toMin(schedule.evening_close))
            return `closes in ${toTime(toMin(schedule.evening_close) - n)}`;
        else
          return 'In Guard Duty';
    };

    useEffect(() => {
      if (pharmacy.pharmacy_standard_hours.length)
      {
          const id = setInterval(() => setNow(new Date()), 30000);
          return () => clearInterval(id);
      }
    }, [pharmacy.pharmacy_standard_hours.length]);

    const status = getstatus(pharmacy.pharmacy_standard_hours[0]);
  return (
    <div className={`flex w-full flex-col border border-gray-200 rounded-2xl ${className}`} onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}>
      <div className="flex flex-col gap-2 px-4 pt-4 pr-8">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-700">
            Open now
          </span>
        </div>

        <h3 className={`${poppins.className} text-lg font-semibold`}>
          {pharmacy?.name}
        </h3>

        <p className={`${poppins.className} flex items-center gap-1 text-sm text-(--tertiary)`}>
          <span className="text-lg">•</span>
          {status}
        </p>
      </div>

      <a
        href={`tel:${pharmacy?.phone}`}
        className="mx-4 mt-3 flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 transition hover:bg-gray-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-white text-lg text-(--tertiary) shadow-sm">
          <LiaPhoneSolid />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] text-gray-500">Phone</span>
          <span className={`${poppins.className} text-sm font-medium text-gray-900`}>
            {pharmacy?.phone}
          </span>
        </span>
      </a>

      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 p-4">
        <Link
          href={`/profile/pharmacy/${pharmacy.ph_id}`}
          prefetch={false}
          className="flex-1 rounded-xl bg-(--tertiary) px-3 py-2 text-center text-sm font-medium text-white transition hover:opacity-80"
        >
          Profile
        </Link>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${pharmacy?.latitude},${pharmacy?.longitude}`}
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