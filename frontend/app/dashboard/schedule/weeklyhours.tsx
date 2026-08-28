import { useState } from "react";

interface DayHours {
  day: string;
  morningOpen: string;
  morningClose: string;
  eveningOpen: string;
  eveningClose: string;
}

type HourField = "morningOpen" | "morningClose" | "eveningOpen" | "eveningClose";

const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];


const initialHours: DayHours[] = dayNames.map((day) => ({
  day,
  morningOpen: "08:30",
  morningClose: "12:30",
  eveningOpen: "15:00",
  eveningClose: "20:00",
}));

export default function WeeklyHours() {
  const [hours, setHours] = useState<DayHours[]>(initialHours);

  function updateHour(idx: number, field: HourField, value: string) {
    setHours((prev) =>
      prev.map((h, i) => (i === idx ? { ...h, [field]: value } : h))
    );
  }

  return (
    <section className="bg-white border border-[#E9ECEF] rounded-2xl p-6 h-full">
      <h3 className="text-xl font-semibold mb-2">Weekly Hours</h3>
      <p className="text-sm text-[#3F4943] mb-4">
        Morning and evening sessions, with a lunch break in between.
      </p>

      <div className="space-y-3 overflow-y-auto pr-1">
        {hours.map((h, idx) => (
          <div key={h.day} className="border border-[#E9ECEF] rounded-xl p-3">
            <p className="font-bold text-sm mb-2">{h.day}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-[#3F4943] uppercase tracking-wide">
                  Morning
                </label>
                <div className="block lg:flex lg:items-center gap-1 mt-1">
                  <input
                    type="time"
                    value={h.morningOpen}
                    onChange={(e) => updateHour(idx, "morningOpen", e.target.value)}
                    className="w-full border border-[#BEC9C1] rounded-lg px-2 py-1 text-sm"
                  />
                  <span className="text-[#6F7A72] text-xs">–</span>
                  <input
                    type="time"
                    value={h.morningClose}
                    onChange={(e) => updateHour(idx, "morningClose", e.target.value)}
                    className="w-full border border-[#BEC9C1] rounded-lg px-2 py-1 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] text-[#3F4943] uppercase tracking-wide">
                  Evening
                </label>
                <div className="block lg:flex lg:items-cente gap-1 mt-1">
                  <input
                    type="time"
                    value={h.eveningOpen}
                    onChange={(e) => updateHour(idx, "eveningOpen", e.target.value)}
                    className="w-full border border-[#BEC9C1] rounded-lg px-2 py-1 text-sm"
                  />
                  <span className="text-[#6F7A72] text-xs">–</span>
                  <input
                    type="time"
                    value={h.eveningClose}
                    onChange={(e) => updateHour(idx, "eveningClose", e.target.value)}
                    className="w-full border border-[#BEC9C1] rounded-lg px-2 py-1 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}