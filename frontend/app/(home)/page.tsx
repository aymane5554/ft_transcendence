"use client"
import PharmacyActions from "@/components/PharmacyActions";
import Errortoast from "@/components/ErrorToast";
import { inter, poppins } from "../fonts";
import { useState, useEffect } from "react";
import { set_toast } from "@/utils/toast";

type HomeData = {
    userRole: string | null;
    pharmacyRequest: "pending" | "accepted" | null;
    pharmacyCount: number;
    listedProducts: number;
};

const fallback: HomeData = {
    userRole: null,
    pharmacyRequest: null,
    pharmacyCount: 0,
    listedProducts: 0,
};

export default function Home() {

    const [homeData, setHomeData] = useState<HomeData>(fallback);

    useEffect(() => {
        async function fetchHomeData() {
            try {
                
                const res = await fetch(`${process.env.NEXT_PUBLIC_HOME_BACKEND}/api/home`, {
                    credentials: "include",
                    cache: "no-store",
                });

                const response = await res.json();

                if (!res.ok) {
                    set_toast("Something went wrong", 0);
                    return;
                }   
                setHomeData(response);
            } catch {
                set_toast("Something went wrong", 0);
            }
        }
        fetchHomeData();
    }, []);
    return (
        <>
            <Errortoast />
            <div className={`${inter.className} flex-1`}>
                <div className="min-h-[200px] flex flex-col bg-[url('/background.jpeg')] bg-cover bg-center bg-no-repeat px-6 py-10 shadow-sm sm:min-h-[250px] sm:px-10 sm:py-14 lg:px-14">
                    <div className="max-w-3xl rounded-3xl">
                        <h1 className={`${poppins.className} text-4xl font-black tracking-tight text-slate-900 sm:text-5xl`}>
                            Instant access to
                            <span className="mt-2 block text-emerald-600">
                                care that never sleeps.
                            </span>
                        </h1>

                        <p className={`${inter.className} mt-6 sm:max-w-xl text-base leading-8 text-slate-500 sm:text-lg`}>
                            Locate pharmacies nearby, compare live
                            availability, check medication stock in real time,
                            and speak with a pharmacist whenever you
                            need guidance.
                        </p>
                    </div>

                    {homeData.userRole === "pharmacy" && (
                        <div className="max-w-xl">
                            <PharmacyActions pharmacyRequest={homeData.pharmacyRequest} />
                        </div>
                    )}
                </div>

                <div className={`${inter.className} grid gap-4 p-5 sm:grid-cols-2 md:grid-cols-3`}>
                    {[
                        {
                            icon: "location_on",
                            title: "Nearby pharmacies",
                            label: "find open pharmacies",
                        },
                        {
                            icon: "inventory_2",
                            title: "Real-time stock",
                            label: "see what's available",
                        },
                        {
                            icon: "person",
                            title: "Pharmacist advice",
                            label: "chat when you need help",
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-sm"
                        >
                            <div className="rounded-full bg-green-100 px-3 py-3">
                                <span className="material-symbols-outlined text-green-900">
                                    {item.icon}
                                </span>
                            </div>

                            <div className="flex flex-col gap-1">
                                <div className={`${poppins.className} font-semibold`}>
                                    {item.title}
                                </div>
                                <div className={`${inter.className} text-sm text-mist-500`}>
                                    {item.label}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className={`${inter.className} sm:mx-5 flex flex-col rounded-xl border border-slate-200 bg-white bg-[url('/map-background.jpeg')] bg-cover bg-center bg-no-repeat p-6 shadow-sm sm:min-h-[300px]`}>
                    <h3 className={`${poppins.className} mt-4 text-3xl font-bold text-slate-900`}>
                        Pharmacy finder
                    </h3>

                    <p className={`${inter.className} mt-3 max-w-md text-lg leading-10 text-slate-500`}>
                        Use your location to discover the cosest pharmacies, check their stock and get directions
                    </p>

                    <a
                        href="/open_pharmacies"
                        className={`${inter.className} mt-auto flex w-fit items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800`}
                    >
                        Explore map
                        <span className="material-symbols-outlined !text-base">
                            arrow_forward
                        </span>
                    </a>
                </div>

                <div className="mt-8 grid gap-5 px-5 md:grid-cols-3">
                    {[
                        {
                            value: "24/7",
                            icon: "handshake",
                            label: "Round-the-clock availability",
                        },
                        {
                            value: homeData.pharmacyCount,
                            icon: "storefront",
                            label: "Verified local pharmacies",
                        },
                        {
                            value: homeData.listedProducts,
                            icon: "pill",
                            label: "Listed Medicaments",
                        }
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="flex items-start justify-between rounded-2xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm"
                        >
                            <div>
                                <p className={`${poppins.className} text-3xl font-black text-slate-900`}>
                                    {stat.value}
                                </p>
                                <p className={`${inter.className} mt-2 text-sm font-medium text-slate-600`}>
                                    {stat.label}
                                </p>
                            </div>

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                                <span
                                    aria-hidden="true"
                                    className="material-symbols-outlined text-2xl! text-emerald-600"
                                >
                                    {stat.icon}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex min-h-[220px] flex-col bg-slate-900 bg-[url('/chat-background.jpeg')] bg-cover bg-center bg-no-repeat p-6 text-white sm:mx-5 sm:rounded-2xl">
                    <h3 className={`${poppins.className} mt-4 text-3xl font-bold`}>
                        Pharmacist consult
                    </h3>

                    <p className={`${inter.className} mt-3 max-w-md py-5 text-base leading-8 text-slate-300`}>
                        Speak with your local pharmacist for prescriptions and stock updates.
                    </p>

                    <a
                        href="/chat"
                        className={`${inter.className} mt-auto inline-flex w-fit items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold hover:bg-emerald-700`}
                    >
                        Chat with pharmacist
                        <span className="material-symbols-outlined !text-base">
                            arrow_forward
                        </span>
                    </a>
                </div>

                <div className="mt-10 grid gap-10 px-5 lg:items-center">
                    <div>
                        <p className={`${poppins.className} text-sm font-semibold uppercase text-emerald-700`}>
                            How it works
                        </p>

                        <div className="mt-8 space-y-4">
                            {[
                                {
                                    title: "Search nearby",
                                    text: "Filter medicaments by price and distance",
                                },
                                {
                                    title: "Compare availability",
                                    text: "See live stock before you leave home.",
                                },
                                {
                                    title: "Don't waste time",
                                    text: "Check Open pharmacies near you",
                                },
                            ].map((item, index) => (
                                <div
                                    key={item.title}
                                    className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-700">
                                        {index + 1}
                                    </div>

                                    <div>
                                        <p className={`${poppins.className} text-lg font-semibold text-slate-900`}>
                                            {item.title}
                                        </p>

                                        <p className={`${inter.className} mt-1 text-sm leading-6 text-slate-600`}>
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}