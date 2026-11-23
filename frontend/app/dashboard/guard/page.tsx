'use client';
import DashTile from "../../../components/DashTitle";
import Template from "../../../components/Template";
import { set_toast } from "@/utils/toast";
import { useEffect, useState } from "react";
import { MdDelete } from "react-icons/md";
import ConfirmationModal from "@/components/Deleteconfirmemodal";
 
type GuardType = "JOUR" | "NUIT" | "HEURES";
 
interface GuardShift {
  id: string;
  guard_date: string;
  type: GuardType;
}
 
const shiftLabels: Record<GuardType, string> = {
  JOUR: "Day",
  NUIT: "Night",
  "HEURES": "24-Hour",
};
 
const guardTypeOptions: { key: GuardType; label: string }[] = [
  { key: "JOUR", label: "Day" },
  { key: "NUIT", label: "Night" },
  { key: "HEURES", label: "24-Hour" },
];
 
function formatGuardDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Listing_products() {
    const [shifts, setShifts] = useState<GuardShift[]>([]);
    const [date, setDate] = useState("");
    const [type, setType] = useState<GuardType>("JOUR");
    const [update, setUpdate] = useState(false);
    const [confirmmodal, setConfirmmodal] = useState<boolean>(false);
    const [deleteid, setDeleteid] = useState<string>('');
    
    const sorted = [...shifts].sort((a, b) => a.guard_date.localeCompare(b.guard_date));

    const fetch_guards = async () => {
        try{

            const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies-guard` , { credentials: "include"});

            const json = await res.json().catch(() => null);

            if (!res.ok)
            {
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                return; 
            }

            setShifts(json);
        }catch (err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    }

    useEffect(() => {
        fetch_guards();
    }, [update])
     
    async function addGuardDate() {
        if (!date) return;
        try {
            const today = new Date().setUTCHours(0, 0, 0, 0);
            const guarddate = new Date(date).setUTCHours(0, 0, 0, 0);

            if (guarddate < today)
            {
                set_toast("Please Provide a Valid Date", 0);
                return ;
            }

            for (const shift of shifts)
            {
                if (shift.guard_date.split("T")[0] === date)
                {
                    set_toast("You already have a guard this day", 0);
                    return;
                }
            }

            const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies-guard`, {
                credentials: "include",
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    "guard_date": date,
                    "type": type
                    })
            })

            if (!res.ok)
            {
                const json = await res.json().catch(() => null);
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                return ;
            }

            setDate("");
            setType("JOUR");
            setUpdate(prev => !prev);
        }
        catch (err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    }
     
    async function removeGuardDate(id: string) {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies-guard/${id}`, {
                credentials: "include",
                method: "DELETE"
            })

            if (!res.ok)
            {
                const json = await res.json().catch(() => null);
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                return ;
            }

            setUpdate(prev => !prev);
        }
        catch (err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    }
    return (
        <div className="flex-1 min-h-screen h-screen">
            <Template>
                <DashTile title="Guard" desc="Your guard duty dates"/>
                <ConfirmationModal confirmmodal={confirmmodal} setConfirmmodal={setConfirmmodal} func={removeGuardDate} id={deleteid} setId={setDeleteid} message="Please confirm the deletion of the selected guard"/>
                <section className="bg-white border border-[#E9ECEF] rounded-2xl p-6 mx-5 max-h-[70vh] flex flex-col">
                    <h3 className="text-xl font-semibold mb-2">Guard Duty Dates</h3>
                    <p className="text-sm text-[#3F4943] mb-4">
                    Add a date and shift type your pharmacy is on guard duty. Clients will see these flagged on your pharmacy page.
                    </p>
                
                    <div className="flex flex-col gap-3 mb-6">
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
                            className="bg-[#004F35] text-white py-2.5 rounded-xl flex items-center justify-center gap-1 text-sm font-semibold cursor-pointer"
                        >
                            Add Guard Date
                        </button>
                    </div>
                
                    <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                        {sorted.length === 0 && (
                            <p className="text-sm text-[#3F4943]">No guard dates added yet.</p>
                        )}
                        {sorted.map((s) => (
                            <div
                            key={s.id}
                            className="flex justify-between items-center p-3 bg-[#F3F4F5] rounded-xl"
                            >
                            <div>
                                <span className="font-bold text-sm">{formatGuardDate(s.guard_date)}</span>
                                <span className="text-xs text-[#3F4943] ml-2">{shiftLabels[s.type]}</span>
                            </div>
                            <button
                                onClick={() => { setDeleteid(s.id); setConfirmmodal(true); }}
                                className="text-[#3F4943] hover:text-[#BA1A1A]"
                                aria-label={`Remove guard date ${s.guard_date}`}
                            >
                                <span className="material-symbols-outlined"><MdDelete /></span>
                            </button>
                            </div>
                            ))}
                    </div>
                </section>
            </Template>
        </div>
    );
}