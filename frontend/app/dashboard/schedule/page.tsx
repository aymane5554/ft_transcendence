'use client';
import DashTile from "../../../components/DashTitle";
import Template from "../../../components/Template";
import { set_toast } from "@/utils/toast";
import { useEffect, useState } from "react";

interface DayHours {
  day: number;
  morning_open: string;
  morning_close: string;
  evening_open: string;
  evening_close: string;
}

type HourField = "morning_open" | "morning_close" | "evening_open" | "evening_close";

const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];


const initialHours: DayHours[] = dayNames.map((day, idx) => ({
  day: idx,
  morning_open: "",
  morning_close: "",
  evening_open: "",
  evening_close: "",
}));

const formatTime = (time: string): Date => {
    return new Date(`1970-01-01T${time}:00.000Z`);
};

const validate_hours = (open: string, close: string,  label: string, day: number) => {
    if (formatTime(open) >= formatTime(close))
    {
      set_toast(`${dayNames[day]}: ${label} open time must be before close time.`, 0);
      return false;
    }
    return true;
}

export default function Listing_products() {
    const [hours, setHours] = useState<DayHours[]>(initialHours);
    // const [update, setUpdate] = useState(false);
    const [flag, setFlag] = useState<boolean>(false)

    function updateHour(idx: number, field: HourField, value: string) {
    setHours((prev) =>
        prev.map((h, i) => (i === idx ? { ...h, [field]: value } : h))
    );
    }

    const fetchdata = async () => {
        try
        {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies_standard_hours/working_hours`, { credentials: 'include'});

        const data = await response.json();

        if (!response.ok)
        {
            const msg = data?.error?.message ?? data?.message ?? "Something went wrong!";
            set_toast(Array.isArray(msg) ? msg[0] : msg, 0);
            return;
        }
        if (Array.isArray(data) && data.length)
        {
            const updated = [...initialHours];

            for (const day of data)
            {
            const idx = updated.findIndex(e => e.day == day.day);
            if (idx !== -1)
            {
                updated[idx] = {
                ...updated[idx],
                morning_open: day.morning_open && day.morning_open !== "--:--" ? day.morning_open : "",
                morning_close: day.morning_close && day.morning_close !== "--:--" ? day.morning_close : "",
                evening_open: day.evening_open && day.evening_open !== "--:--" ? day.evening_open : "",
                evening_close: day.evening_close && day.evening_close !== "--:--" ? day.evening_close : "",
                }
            }
            }

            setHours(updated);
        }
        }catch (err: any)
        {
            set_toast("somthing went wrong!", 0);
        }
    }

    useEffect(() => {
        fetchdata();
    }, []);

    const submitData = async () => {
        try
        {
        let hasEmpty = false;
        for (const hour of hours) {
            if (!hour.morning_open || hour.morning_open === "--:--" ||
                !hour.morning_close || hour.morning_close === "--:--" ||
                !hour.evening_open || hour.evening_open === "--:--" ||
                !hour.evening_close || hour.evening_close === "--:--") {
            hasEmpty = true;
            break;
            }
        }

        if (hasEmpty)
        {
            setFlag(true);
            set_toast("please fill the weekly hours", 0);
            setTimeout(() => { setFlag(false) }, 5000);
            return ;
        }

        for (const hour of hours)
        {
            if (!validate_hours(hour.morning_open, hour.morning_close, "Morning", hour.day))
            return;
            if (!validate_hours(hour.evening_open, hour.evening_close, "Evening", hour.day))
            return;
        }
            
        const submit = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies_standard_hours/working_hours`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", },
            credentials: 'include',
            body: JSON.stringify({ days: hours })
        })

        if (!submit.ok)
        {
            const json = await submit.json();
            const msg = json?.error?.message ?? json?.message ?? 'Somthing Went Wrong';
            set_toast(Array.isArray(msg) ? msg[0] : msg, 0);
            return ;
        }

            set_toast('Working Hours Has Been Updated Succefuly', 1);
        }catch (err:any)
        {
            set_toast("failed to update Hours, please try again", 0);
        }
    }


    return (
        <div className="flex-1 min-h-screen">
            <Template>
                <DashTile title="Schedule" desc="Your weekly hours."/>
                    <section className="bg-white border border-[#E9ECEF] rounded-2xl p-6 h-full mx-5 mb-5">
                        <h3 className="text-xl font-semibold mb-2">Weekly Hours</h3>
                        <p className="text-sm text-[#3F4943] mb-4">
                            Morning and evening sessions, with a lunch break in between.
                        </p>

                        <div className="space-y-5 overflow-y-auto pr-1 mb-6">
                            {hours.map((h, idx) => (
                            <div key={idx} className="border border-[#E9ECEF] rounded-xl p-3">
                                <p className="font-bold text-sm mb-2">{dayNames[h.day]}</p>
                                <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] text-[#3F4943] uppercase tracking-wide">
                                    Morning
                                    </label>
                                    <div className="block lg:flex lg:items-center gap-1 mt-1">
                                    <input
                                        type="time"
                                        value={h.morning_open}
                                        onChange={(e) => updateHour(idx, "morning_open", e.target.value)}
                                        className={`w-full border rounded-lg px-2 py-1 text-sm ${(flag && h.morning_open === "--:--") ? 'border-red-500' : 'border-[#BEC9C1]'}`}
                                    />
                                    <span className="text-[#6F7A72] text-xs">–</span>
                                    <input
                                        type="time"
                                        value={h.morning_close}
                                        onChange={(e) => updateHour(idx, "morning_close", e.target.value)}
                                        className={`w-full border rounded-lg px-2 py-1 text-sm ${(flag && h.morning_close === "--:--") ? 'border-red-500' : 'border-[#BEC9C1]'}`}
                                    />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-[#3F4943] uppercase tracking-wide">
                                    Evening
                                    </label>
                                    <div className="block lg:flex lg:items-center gap-1 mt-1">
                                    <input
                                        type="time"
                                        value={h.evening_open}
                                        onChange={(e) => updateHour(idx, "evening_open", e.target.value)}
                                        className={`w-full border rounded-lg px-2 py-1 text-sm ${(flag && h.evening_open === "--:--") ? 'border-red-500' : 'border-[#BEC9C1]'}`}
                                    />
                                    <span className="text-[#6F7A72] text-xs">–</span>
                                    <input
                                        type="time"
                                        value={h.evening_close}
                                        onChange={(e) => updateHour(idx, "evening_close", e.target.value)}
                                        className={`w-full border rounded-lg px-2 py-1 text-sm ${(flag && h.evening_close === "--:--") ? 'border-red-500' : 'border-[#BEC9C1]'}`}
                                    />
                                    </div>
                                </div>
                                </div>
                            </div>
                            ))}
                        </div>

                        <button className="bg-[#004F35] text-white py-2.5 rounded-xl flex items-center justify-center gap-1 text-sm font-semibold w-full cursor-pointer disabled:opacity-70 disabled:cursor-default"
                        onClick={
                            () =>{
                            submitData();
                            }}
                            disabled={flag}
                            >Submit</button>
                    </section>
            </Template>
        </div>
    );
}