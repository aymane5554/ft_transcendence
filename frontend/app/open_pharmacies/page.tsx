'use client';
import { useEffect, useState } from "react";
import { Map, MapControls,
            MapMarker,
            MarkerContent,
            MarkerLabel,
            MarkerPopup, } from "@/components/ui/map";
import { Card } from "@/components/ui/card";
import PharmacyCard from "@/components/Pharmacy_card";
import { set_toast } from "@/utils/toast";
import { LuMapPinHouse } from "react-icons/lu";
import { TbMapPinPlus } from "react-icons/tb";
import { todayschedulepayload } from "../dashboard/page";


export interface UserLocation {
    city: string | null;
    latitude: number;
    longitude: number;
}

export interface Pharmacy
{
    pharmacy_standard_hours: todayschedulepayload[];
    ph_id: string;
    created_at: Date | null;
    name: string;
    phone: string;
    latitude: number | null;
    longitude: number | null;
    city: string | null;
    region: string | null;
    pharmacy_guards: {
        guard_date: Date;
        type: any;
    }[];
}

export type pharmacies = Pharmacy;

interface data
{
    data: Pharmacy[];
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

const DEFAULT_CITY = 'Agadir';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function readCache(key: string): string | null {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const { value, expires } = JSON.parse(raw);
        if (Date.now() > expires) {
            localStorage.removeItem(key);
            return null;
        }
        return value;
    } catch {
        return null;
    }
}

function writeCache(key: string, value: string) {
    try {
        localStorage.setItem(key, JSON.stringify({ value, expires: Date.now() + CACHE_TTL_MS }));
    } catch {}
}

function PharmacyCardSkeleton() {
    return (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xs animate-pulse">
            <div className="flex items-start justify-between gap-2">
                <div className="h-5 w-3/5 rounded-md bg-gray-200" />
                <div className="h-5 w-16 rounded-full bg-gray-200" />
            </div>
            <div className="h-3.5 w-2/5 rounded-md bg-gray-100" />
            <div className="mt-1 flex items-center justify-between border-t border-gray-100 pt-3">
                <div className="h-4 w-28 rounded-md bg-gray-200" />
                <div className="h-4 w-24 rounded-md bg-gray-200" />
            </div>
        </div>
    );
}

export default function OpenPharmacies()
{
    const [scity, setScity] = useState<string>(DEFAULT_CITY);
    const [ll, setLl] = useState<{ latitude: number; longitude: number }>({
        latitude: 30.381083,
        longitude: -9.485167,
    });
    const [loaded, setLoaded] = useState<boolean>(false)
    const [error, setError] = useState<boolean>(false);
    const [pharmacies, setPharmacies] = useState<Pharmacy[] | null>(null);
    const [selected, setSelected] = useState<string | null>(null);

    function getPosition(): Promise<GeolocationPosition> {
        return new Promise<GeolocationPosition>((resolve, reject) => {
            if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
                reject(new Error("Geolocation is not available"));
                return;
            }

            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: false,
                timeout: 15000,
                maximumAge: 5 * 60 * 1000,
            });
        });
    }

    const fetch_data = async (city: string) => {

        if (!city)
        {
            set_toast('please enable location to use this functionality', 0);
            setLoaded(true);
            return;
        }

        setError(false);
        try{

            const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies_standard_hours/open_pharmacies_now/${encodeURIComponent(city)}`,
                {credentials: 'include'}
            );

            if (!res.ok)
            {
                set_toast('somthing went wrong', 0);
                setError(true);
                return;
            }

            const json : data = await res.json();

            setPharmacies(json.data);
        }catch(err: any)
        {
            set_toast('somthing went Wrong', 0);
            setError(true);
        }
        finally{
            setLoaded(true);
        }
    }

    async function getCity() {
        try{
            const { coords } = await getPosition();
            const { latitude, longitude } = coords;

            const key = `city:${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
            let city = readCache(key);

            if (!city) {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&addressdetails=1&accept-language=en&lat=${latitude}&lon=${longitude}`
                );

                if (!res.ok) {
                    throw new Error(`geolocation failed: ${res.status}`);
                }

                const data: NominatimResponse = await res.json();
                const address = data.address ?? {};

                city =
                    address.city ??
                    address.town ??
                    address.village ??
                    address.municipality ??
                    address.county ??
                    null;

                if (city) writeCache(key, city);
            }

            if (city) setLl({ latitude, longitude });

            const finalCity = city ?? DEFAULT_CITY;
            setScity(finalCity)

            fetch_data(finalCity);

            return { city: finalCity, latitude, longitude };
        }catch (err: any)
        {
            set_toast('Location is off or Somthing Went Wrong, Please enable Your location. Using Default City...', 0)
            fetch_data(scity);
        }
    }

    useEffect(() => {
        getCity()
    }, []);


    useEffect(() => {
        const id = setInterval(() => fetch_data(scity), 5 * 60 * 1000);
        return () => clearInterval(id);
    }, [scity]);

    return (
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
            <aside className="min-h-0 flex-1 md:flex-none h-full w-full md:w-100 shrink-0 overflow-y-auto border-t md:border-t-0 md:border-r bg-white p-4 md:p-6 max-h-full">
                <h1 className="text-xl md:text-2xl font-bold">Open pharmacies</h1>

                {!loaded ? (
                    <div className="mt-2 h-4 w-36 rounded-md bg-gray-200 animate-pulse" />
                ) : (
                    <p className="mt-1 text-sm text-gray-500">
                        {scity ? `Near ${scity}` : "Location unavailable"}
                    </p>
                )}

                <div className="flex flex-col gap-2 mt-4">
                    {!loaded ? (
                        Array.from({ length: 4 }).map((_, idx) => (
                            <PharmacyCardSkeleton key={idx} />
                        ))
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Something went wrong
                            </h2>
                            <p className="max-w-xs text-sm text-gray-500">
                                We couldn't load the open pharmacies.
                                <button onClick={() => fetch_data(scity)} className="underline ml-1 cursor-pointer">Retry</button>
                            </p>
                        </div>
                    ) : pharmacies && pharmacies.length > 0 ? (
                        pharmacies.map((pharmacy) => (
                            <PharmacyCard key={pharmacy.ph_id} pharmacy={pharmacy} onHover={(ishover) => {setSelected( ishover ? pharmacy.ph_id : null)}}
                            className={`${selected === pharmacy.ph_id ? "border-(--primary) ring-1 ring-(--primary) shadow-sm scale-105"
                                : "border-gray-200"} transition-all duration-200`}/>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                            <h2 className="text-lg font-semibold text-gray-900">
                                No pharmacy is open right now
                            </h2>
                            <p className="max-w-xs text-sm text-gray-500">
                                We couldn't find any open pharmacies near {scity ?? "you"}. Try again
                                later or check the on-duty pharmacies for tonight.
                            </p>
                        </div>
                    )}
                </div>
            </aside>

            {!loaded ? (
                <div className="order-first md:order-last h-[45%] md:h-full w-full md:w-auto md:flex-1 relative bg-gray-100 animate-pulse flex items-center justify-center">
                    <div className="absolute right-4 top-4 flex flex-col gap-2">
                        <div className="size-8 rounded-md bg-white/80 shadow-xs" />
                        <div className="size-8 rounded-md bg-white/80 shadow-xs" />
                    </div>
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                        <div className="flex size-12 items-center justify-center rounded-full bg-white/90 shadow-sm">
                            <div className="cursor-pointer text-blue-600 drop-shadow-md transition-transform hover:scale-110">
                                <LuMapPinHouse className="size-8 fill-blue-500 stroke-white stroke-2" />
                            </div>
                        </div>
                        <span className="text-xs font-medium tracking-wide text-gray-400">
                            Finding your location…
                        </span>
                    </div>
                </div>
            ) : (
                <Card
                    suppressHydrationWarning
                    className="order-first md:order-last h-[45%] md:h-full w-full md:w-auto md:flex-1 overflow-hidden rounded-none border-0 p-0"
                >
                <Map center={[ll?.longitude ?? 0, ll?.latitude ?? 0]} zoom={12}
                    maxBounds={[[ll?.longitude - 0.20, ll?.latitude - 0.20], [ll?.longitude + 0.20, ll?.latitude + 0.20]]} theme="light">
                        <MapControls />
                        <MapMarker longitude={ll.longitude} latitude={ll.latitude}>
                            <MarkerContent>
                                <div className="cursor-pointer text-blue-600 drop-shadow-md transition-transform hover:scale-110">
                                    <LuMapPinHouse className="size-8 fill-blue-500 stroke-white stroke-2" />
                                </div>
                            </MarkerContent>
                        </MapMarker>
                        {pharmacies
                            ?.filter((p) => p.latitude != null && p.longitude != null)
                            .map((pharmacy) => (
                            <MapMarker
                                key={pharmacy.ph_id}
                                longitude={pharmacy.longitude!}
                                latitude={pharmacy.latitude!}
                            >
                                <MarkerContent>
                                    <div className={`cursor-pointer text-(--primary) drop-shadow-md transition-transform hover:scale-160 ${selected == pharmacy.ph_id ? "scale-160" : ""}`}
                                        onMouseEnter={() => setSelected(pharmacy.ph_id)}onMouseLeave={() => setSelected(null)}>
                                        <TbMapPinPlus className="size-8 fill-(--secondary) stroke-(--primary) stroke-2"/>
                                    </div>
                                    <MarkerLabel position="bottom" className="font-bold">
                                        {pharmacy.name}
                                    </MarkerLabel>
                                </MarkerContent>
                                <MarkerPopup className="p-0 w-72 outline-none focus:outline-none focus-visible:outline-none">
                                    <PharmacyCard key={pharmacy.ph_id} pharmacy={pharmacy}/>
                                </MarkerPopup>
                            </MapMarker>
                        ))}
                    </Map>
                </Card>
            )}
        </div>
    );
}