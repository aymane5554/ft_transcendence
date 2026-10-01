
"use client";

import NavBar from "./components/Navbar";
import PharmacyForm from "./components/PharmacyForm";
import { useEffect, useState } from "react";

type PharmacyStatus = "pending" | "accepted" | null;

type HomeData = {
    userRole: string | null;
    pharmacyRequest: PharmacyStatus;
    pharmacyCount: number;
};

export default function Home() {
    const [pharmacyCount, setPharmacyCount] = useState<number>(0);
    const [role, setRole] = useState<string | null>(null);
    const [pharmacyRequest, setPharmacyRequest] =
        useState<PharmacyStatus>(null);

    const [showPharmacyForm, setShowPharmacyForm] =
        useState<boolean>(false);

    async function handleLogout(): Promise<void> {
        try {
            await fetch("http://localhost:4000/auth/logout", {
                credentials: "include",
            });
        } catch (error) {
            console.error("Failed to log out:", error);
        } finally {
            setRole(null);
        }
    }

    useEffect(() => {
        async function verifyToken(): Promise<void> {
            try {
                await fetch("http://localhost:4000/auth/verify-token", {
                    credentials: "include",
                });
            } catch (error) {
                console.error("Failed to verify token:", error);
            }
        }

        verifyToken();
    }, []);

    useEffect(() => {
        async function connectBackend(): Promise<void> {
            try {
                const response = await fetch(
                    "http://localhost:3002/api/home",
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    setRole(null);
                    setPharmacyRequest(null);
                    return;
                }

                const data: HomeData = await response.json();

                setRole(data.userRole);
                setPharmacyRequest(data.pharmacyRequest);
                setPharmacyCount(data.pharmacyCount);
            } catch (error) {
                console.error("Failed to fetch home data:", error);

                setPharmacyCount(0);
                setRole(null);
                setPharmacyRequest(null);
            }
        }

        connectBackend();
    }, []);

    return (
        <div className="min-h-screen">
            <NavBar logged={false} onLogout={handleLogout} />

            <div className="mx-auto px-6 pb-16 lg:px-8">
                <div className="pb-6 pt-6">
                    <h1 className="mt-6 text-5xl font-black text-slate-900">
                        Instant access to
                        <span className="mt-2 block text-emerald-600">
                            care that never sleeps.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                        Locate pharmacies nearby, compare live availability,
                        check medication stock in real time, and speak with a
                        licensed pharmacist whenever you need trusted guidance.
                    </p>

                    {role === "pharmacy" && (
                        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                            {pharmacyRequest === "pending" ? (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 font-semibold text-amber-800 shadow-sm">
                                    Your request is awaiting confirmation
                                </div>
                            ) : pharmacyRequest === "accepted" ? (
                                <div className="rounded-2xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-lg hover:bg-emerald-800">
                                    Manage your pharmacy
                                </div>
                            ) : (
                                <button
                                    onClick={() =>
                                        setShowPharmacyForm(true)
                                    }
                                    className="rounded-2xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-lg"
                                >
                                    List my pharmacy
                                </button>
                            )}
                        </div>
                    )}

                    <div className="mt-10 grid gap-4 pt-6 sm:grid-cols-2">
                        {[
                            {
                                icon: "schedule",
                                label: "Real-time hours",
                            },
                            {
                                icon: "inventory_2",
                                label: "Live stock checks",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm"
                            >
                                <span className="material-symbols-outlined text-emerald-600">
                                    {item.icon}
                                </span>

                                <span className="text-sm font-medium text-slate-700">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {[
                        {
                            value: "24/7",
                            label: "Round-the-clock availability",
                        },
                        {
                            value: pharmacyCount,
                            label: "Verified local pharmacies",
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-white p-6 shadow-sm"
                        >
                            <p className="text-3xl font-black text-slate-900">
                                {stat.value}
                            </p>

                            <p className="mt-3 text-sm text-slate-600">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-10 grid gap-10 lg:items-center">
                    <div>
                        <p className="text-sm font-semibold uppercase text-emerald-700">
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
                                        <p className="text-lg font-semibold text-slate-900">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-sm leading-6 text-slate-600">
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <span className="material-symbols-outlined !text-3xl text-emerald-600">
                                local_pharmacy
                            </span>

                            <h3 className="mt-4 text-2xl font-bold text-slate-900">
                                Pharmacy finder
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                Discover nearby pharmacies with transparent
                                hours, and stock updates.
                            </p>

                            <a
                                href="#"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700"
                            >
                                Explore map
                                <span className="material-symbols-outlined !text-base">
                                    arrow_forward
                                </span>
                            </a>
                        </div>

                        <div className="rounded-2xl bg-slate-900 p-6 text-white">
                            <span className="material-symbols-outlined !text-3xl text-emerald-300">
                                video_call
                            </span>

                            <h3 className="mt-4 text-2xl font-bold">
                                Pharmacist consult
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-slate-300">
                                Speak with your local pharmacist for
                                prescriptions and stock updates.
                            </p>

                            <a
                                href="#"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300"
                            >
                                Chat with pharmacist
                                <span className="material-symbols-outlined !text-base">
                                    arrow_forward
                                </span>
                            </a>
                        </div>

                        <div className="rounded-3xl bg-emerald-600 p-6 text-white shadow-lg shadow-emerald-200 md:col-span-2">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm uppercase text-emerald-100">
                                        Emergency support
                                    </p>

                                    <h3 className="mt-3 text-3xl font-black">
                                        Medication access when it matters most.
                                    </h3>
                                </div>

                                <span className="material-symbols-outlined !text-4xl text-emerald-100">
                                    medical_services
                                </span>
                            </div>

                            <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50">
                                Our network prioritizes urgent prescription
                                fulfillment and on-call pharmacist guidance at
                                selected 24/7 locations.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-10 pb-6">
                    <div className="rounded-xl bg-green-900 px-8 py-10 text-white lg:px-10">
                        <p className="text-sm font-semibold uppercase text-emerald-200">
                            Ready when you are
                        </p>

                        <h2 className="mt-3 text-4xl font-black">
                            Find fast, reliable care in minutes.
                        </h2>
                    </div>
                </div>
            </div>

            {showPharmacyForm && (
                <PharmacyForm
                    setShowPharmacyForm={setShowPharmacyForm}
                />
            )}
        </div>
    );
}

