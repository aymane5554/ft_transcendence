import { useEffect, useState } from "react"

export default function NearbyPharmacy({ location, setLocation })
{

    const [closest, setClosest] = useState(null);

    useEffect(() =>{
        if (location === null)
            return;
        const [lat, lon] = location;

        if (lat === null || lon === null)
            return;

        fetch(`http://localhost:3002/api/home/closest?lat=${lat}&lon=${lon}`)
        .then((response) => response.json())
        .then((data) =>{
            setClosest(data)
        })
        .catch(() =>
        {
            setClosest(null)
        })
    }, [location])

    return(
        <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-emerald-200/50 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.12)]">
                <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Today</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">Open now</p>
                </div>
                <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    14 locations
                </div>
                </div>

                <div className="mt-6 rounded-[1.5rem] bg-slate-900 p-5 text-white shadow-inner">
                <div className="flex items-center justify-between">
                    <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Closest match</p>
                    <p className="mt-2 text-xl font-semibold">Greenfield Pharmacy</p>
                    </div>
                    <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white">Open</span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-slate-300">
                    <div className="flex items-center justify-between">
                    <span>Distance</span>
                    <span className="font-medium text-white">0.7 mi</span>
                    </div>
                    <div className="flex items-center justify-between">
                    <span>Availability</span>
                    <span className="font-medium text-emerald-300">97% stocked</span>
                    </div>
                    <div className="flex items-center justify-between">
                    <span>Wait time</span>
                    <span className="font-medium text-white">12 min</span>
                    </div>
                </div>
                </div>
            </div>
        </div>
    )
}