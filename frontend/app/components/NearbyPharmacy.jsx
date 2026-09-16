"use client;"
import { useEffect, useState } from "react";
import useGeoLocation from "./../hooks/useGeoLocation.js"

export default function NearbyPharmacy()
{
    const [location, setLocation] = useState(null);
    const [closest, setClosest] = useState(null);
    const [closestCount, setClosestCount] =  useState(0);

    useGeoLocation(setLocation);
    useEffect(() => {
        async function location_backend() {
            try{
                if (!Array.isArray(location))
                return;
                const [lat, lon] = location;
                const response = await fetch(`http://localhost:3002/api/home-location?lat=${lat}&lon=${lon}`)
                if (!response.ok)
                {
                    setClosest(false);
                    setClosestCount(0);
                    return;
                }
                const data = await response.json();
                setClosest(data.closest);
                setClosestCount(data.nearbyCount);
            }
            catch(error)
            {
                setClosest(null)
                setClosestCount(0);
            }
        }
        location_backend();
    }, [location])


    return(
        <div className="">
            <div className=" border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase text-slate-400">Today</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">Closest Pharmacies</p>
                </div>

                <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {closestCount} locations
                </div>
                </div>

                <div className="mt-6 rounded-xl bg-slate-900 p-5 text-white">
                    {closest ? <>
                        <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Closest match</p>
                            <p className="mt-2 text-xl font-semibold">{closest.name}</p>
                            </div>
                

                        <div className="mt-5 space-y-3 text-sm text-slate-300">
                            <div className="flex items-center justify-between">
                            <span>Distance</span>
                            <span className="font-medium text-white">{Number(closest.distance).toFixed(2)} km</span>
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