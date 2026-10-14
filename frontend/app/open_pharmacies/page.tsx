'use client';

import { useEffect, useState } from "react";
import { Map, MapControls } from "@/components/ui/map";
import { Card } from "@/components/ui/card";
import { poppins, inter } from "../fonts";
import { LiaDirectionsSolid } from "react-icons/lia";

export interface UserLocation {
    city: string | null;
    latitude: number;
    longitude: number;
}

interface NominatimAddress {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
}

interface NominatimResponse {
    address?: NominatimAddress;
}



export default function open_pharmacies()
{
    const [scity, setScity] = useState<string | null>(null);
    const [ll, setLl] = useState<{latitude: number, longitude: number}>();
    const [fetching, setFetching] = useState<boolean>(false)
    
    function getPosition(): Promise<GeolocationPosition> {
        return new Promise<GeolocationPosition>((resolve, reject) => {
            if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
                reject(new Error("Geolocation is not available"));
                return;
            }
        
            navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 8000,
            });
        });
    }
    
    async function getCity() {
        try{

            const { coords } = await getPosition();
            const { latitude, longitude } = coords;
            console.log("latitude:" + latitude + "longitude:" + longitude);

            setLl({latitude, longitude});
            
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&addressdetails=1&accept-language=en&lat=${latitude}&lon=${longitude}`
            );
            
            if (!res.ok) {
                throw new Error(`Reverse geocoding failed: ${res.status}`);
            }
            
            const data: NominatimResponse = await res.json();
            const address = data.address ?? {};
            
            const city =
                address.city ??
                address.town ??
                address.village ??
                address.municipality ??
                address.county ??
                null;
    
            console.log(city);
            setScity(city)
            
            return { city, latitude, longitude };
        }catch (err: any)
        {
            console.log(err.message);
        }
        finally{
            setFetching(true);
        }
    }

    useEffect(() => { getCity() }, []);

    return(
        // Mobile: map on top, list below. Desktop (md+): list on the left, map on the right.
        <div className="flex flex-col md:flex-row h-[calc(100dvh-72px)] overflow-hidden">
        <aside className="min-h-0 flex-1 md:flex-none h-full w-full md:w-100 shrink-0 overflow-y-auto border-t md:border-t-0 md:border-r bg-white p-4 md:p-6 max-h-full">
            <h1 className="text-xl md:text-2xl font-bold">Open pharmacies Now</h1>
            <p className="mt-1 text-sm text-gray-500">
            {scity ? `Near ${scity}` : "Finding your location…"}
            </p>

            <div className={`border-gray-200 border rounded-2xl px-3 py-3 flex flex-col gap-3 my-5`}>
                <div>
                    <h2 className={`${poppins.className} text-lg`}>Pharmacy Name</h2>
                    <p className={`ml-2 text-(--tertiary) -mt-1 ${inter.className} flex gap-1 items-center`}><span className=" text-(--tertiary) text-xl">•</span>closes in 2h00min</p>
                </div>
                <div className="flex gap-2 items-center">
                    <button className="flex-1 py-2 px-4 bg-(--tertiary) text-white rounded-xl cursor-pointer hover:opacity-80">Profile</button>
                    <button className="flex-1 py-2 px-4 bg-white text-(--tertiary) rounded-xl border-(--tertiary) border cursor-pointer hover:opacity-80 flex items-center justify-center gap-1">
                        <LiaDirectionsSolid />Directions</button>
                </div>
            </div>
        </aside>
 
      {fetching && (<Card suppressHydrationWarning className="order-first md:order-last h-[45%] md:h-full w-full md:w-auto md:flex-1 overflow-hidden rounded-none border-0 p-0">
        <Map center={[ll?.longitude ?? 0, ll?.latitude ?? 0]} zoom={11} theme="light">
          <MapControls />
        </Map>
      </Card>)}
    </div>
    );
}