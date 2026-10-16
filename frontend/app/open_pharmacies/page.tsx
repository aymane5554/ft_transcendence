'use client';

import { useEffect, useState } from "react";
import { Map, MapControls,
            MapMarker,
            MarkerContent,
            MarkerLabel,
            MarkerPopup, } from "@/components/ui/map";
import { Card } from "@/components/ui/card";
import { poppins } from "../fonts";
import PharmacyCard from "@/components/Pharmacy_card";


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
                throw new Error(`geocoding failed: ${res.status}`);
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
        <div className="flex flex-col md:flex-row h-screen md:absolute md:inset-0 overflow-hidden">
        <aside className="min-h-0 flex-1 md:flex-none h-full w-full md:w-100 shrink-0 overflow-y-auto border-t md:border-t-0 md:border-r bg-white p-4 md:p-6 max-h-full">
            <h1 className="text-xl md:text-2xl font-bold">Open pharmacies</h1>
            <p className="mt-1 text-sm text-gray-500">
            {scity ? `Near ${scity}` : "Finding your location…"}
            </p>
            <div className="flex flex-col gap-2 mt-4">
                <PharmacyCard />
            </div>
        </aside>
 
      {fetching && (<Card suppressHydrationWarning className="order-first md:order-last h-[45%] md:h-full w-full md:w-auto md:flex-1 overflow-hidden rounded-none border-0 p-0">
        <Map center={[ll?.longitude ?? 0, ll?.latitude ?? 0]} zoom={11} theme="light">
          <MapControls />
          <MapMarker key={1} longitude={ll?.longitude ?? 0} latitude={ll?.latitude ?? 0}>
            <MarkerContent>
                <div className="size-5 cursor-pointer rounded-full border-2 border-white bg-(--tertiary) shadow-lg transition-transform hover:scale-110" />
                <MarkerLabel position="bottom">Pharmacie Centrale</MarkerLabel>
            </MarkerContent>
            <MarkerPopup className="p-0 w-72 outline-none focus:outline-none focus-visible:outline-none">
                <PharmacyCard />
            </MarkerPopup>
          </MapMarker>
        </Map>
      </Card>)}
    </div>
    );
}