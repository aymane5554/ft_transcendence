import { useState } from "react";
import { MdDelete } from "react-icons/md";
 
type GuardType = "JOUR" | "NUIT" | "24_HEURES";
 
interface GuardShift {
  date: string;
  type: GuardType;
}
 
const shiftLabels: Record<GuardType, string> = {
  JOUR: "Day",
  NUIT: "Night",
  "24_HEURES": "24-Hour",
};
 
const guardTypeOptions: { key: GuardType; label: string }[] = [
  { key: "JOUR", label: "Day" },
  { key: "NUIT", label: "Night" },
  { key: "24_HEURES", label: "24-Hour" },
];
 
function formatGuardDate(d: string) {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
 
const initialShifts: GuardShift[] = [
  { date: "2026-08-01", type: "JOUR" },
  { date: "2026-08-15", type: "NUIT" },
];
 
export default function GuardDutyDates() {
  const [shifts, setShifts] = useState<GuardShift[]>(initialShifts);
  const [date, setDate] = useState("");
  const [type, setType] = useState<GuardType>("JOUR");
 
  const sorted = [...shifts].sort((a, b) => a.date.localeCompare(b.date));
 
  function addGuardDate() {
    if (!date) return;
    // UNIQUE(ph_id, guard_date) — one row per date, so replace any existing entry for it
    setShifts((prev) => [...prev.filter((s) => s.date !== date), { date, type }]);
    setDate("");
    setType("JOUR");
  }
 
  function removeGuardDate(d: string) {
    setShifts((prev) => prev.filter((s) => s.date !== d));
  }
 
  return (
    <section className="bg-white border border-[#E9ECEF] rounded-2xl p-6">
      <h3 className="text-xl font-semibold mb-2">Guard Duty Dates</h3>
      <p className="text-sm text-[#3F4943] mb-4">
        Add a date and shift type your pharmacy is on guard duty. Clients will see these flagged on your pharmacy page.
      </p>
 
      <div className="flex flex-col gap-3 mb-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-[#BEC9C1] rounded-xl px-4 py-2"
        />
 
        <div className="flex flex-wrap gap-2">
          {guardTypeOptions.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => setType(o.key)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                type === o.key
                  ? "bg-[#004F35] text-white border-[#004F35]"
                  : "border-[#BEC9C1] text-[#3F4943]"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
 
        <button
          onClick={addGuardDate}
          className="bg-[#004F35] text-white py-2.5 rounded-xl flex items-center justify-center gap-1 text-sm font-semibold"
        >
          Add Guard Date
        </button>
      </div>
 
      <div className="space-y-2 max-h-full overflow-y-auto pr-1">
        {sorted.length === 0 && (
          <p className="text-sm text-[#3F4943]">No guard dates added yet.</p>
        )}
        {sorted.map((s) => (
          <div
            key={s.date}
            className="flex justify-between items-center p-3 bg-[#F3F4F5] rounded-xl"
          >
            <div>
              <span className="font-bold text-sm">{formatGuardDate(s.date)}</span>
              <span className="text-xs text-[#3F4943] ml-2">{shiftLabels[s.type]}</span>
            </div>
            <button
              onClick={() => removeGuardDate(s.date)}
              className="text-[#3F4943] hover:text-[#BA1A1A]"
              aria-label={`Remove guard date ${s.date}`}
            >
              <span className="material-symbols-outlined"><MdDelete /></span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}