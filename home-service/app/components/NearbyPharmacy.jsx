import { useEffect, useState } from "react"

export default function NearbyPharmacy({closest, closestCount})
{
    return(
        <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-emerald-200/50 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.12)]">
                <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Today</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">Closest Pharmacies</p>
                </div>

                <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {closestCount} locations
                </div>
                </div>

                <div className="mt-6 rounded-[1.5rem] bg-slate-900 p-5 text-white shadow-inner">
                    {closest ? <>
                        <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Closest match</p>
                            <p className="mt-2 text-xl font-semibold">{closest.name}</p>
                            </div>
                

                        <div className="mt-5 space-y-3 text-sm text-slate-300">
                            <div className="flex items-center justify-between">
                            <span>Distance</span>
                            <span className="font-medium text-white">{closest.distance.toFixed(2)} km</span>
                            </div>
                            <div className="flex items-center justify-between">
                            <span>City</span>
                            <span className="font-medium text-emerald-300">{closest.city}</span>
                            </div>
                            <div className="flex items-center justify-between">
                            <span>Views</span>
                            <span className="font-medium text-white">{closest.views}</span>
                            </div>
                        </div></> :
                        <>
                            No close pharmacies found, enable geolocation                        
                        </>
                    }

                </div>
            </div>
        </div>
    )
}