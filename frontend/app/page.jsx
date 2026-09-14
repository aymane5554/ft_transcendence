"use client";
import NavBar from "./components/Navbar";
import { useEffect, useState } from "react";
import useGeoLocation from "./hooks/useGeoLocation.js"
import NearbyPharmacy from "./components/NearbyPharmacy.jsx"

const emptyPharmacyForm = {
    name: "",
    phone: "",
    city: "",
    region: "",
    latitude: "",
    longitude: "",
};

export default function Home() {

    const [pharmacyCount, setPharmacyCount] = useState(0);
    const [location, setLocation] = useState(null);
    const [closest, setClosest] = useState(null);
    const [closestCount, setClosestCount] = useState(0);
    const [logged, setLogged] = useState(false);
    const [role, setRole] = useState(null);


    const [pharmacyErrors, setPharmacyErrors] = useState({});
    const [showPharmacyForm, setShowPharmacyForm] = useState(true)
    const [pharmacyForm, setPharmacyForm] = useState(emptyPharmacyForm)
    const [pharmacySubmitError, setPharmacySubmitError ] = useState("")
    const [isSubmittingPharmacy, setIsSubmittingPharmacy] = useState(false)

    useGeoLocation(setLocation);

    async function handleLogout() {
        try {
            await fetch('http://localhost:4000/auth/logout', {
                credentials: 'include',
            });
        } catch (error) {
            console.error('Failed to log out:', error);
        } finally {
            setLogged(false);
            setRole(null);
        }
    }
    
    useEffect(() =>{
        async function verify_token()
        {
            try{
                const response = await fetch('http://localhost:4000/auth/verify-token', {credentials: 'include'})
                setLogged(response.ok)
            } catch(error)
            {
                console.error("Failed to verify token:", error)
                setLogged(false);
            }
        }
        verify_token();
    }, [])

    useEffect(() =>{

       
        if (!Array.isArray(location)) {
             fetch(`http://localhost:3002/api/home`, {
                credentials: "include"
            }).then((response) => response.json())
            .then((data) =>{
                setPharmacyCount(data.pharmacyCount)
                setClosestCount(0)
                setRole(data.userRole)
            })
            .catch((error) => {
                console.error("Failed to fecth home stats", error)
            })
            return;
        }
        const [lat, lon] = location
        fetch(`http://localhost:3002/api/home?lat=${lat}&lon=${lon}`, {
            credentials: "include"
        }).then((response) => response.json())
        .then((data) =>{
            setPharmacyCount(data.pharmacyCount)
            setClosest(data.closest)
            setClosestCount(data.nearbyCount)
            setRole(data.userRole)
        })
        .catch((error) => {
            console.error("Failed to fecth home stats", error)
        })
    }, [location]);

    function resetPharmacyForm()
    {
        setPharmacyForm(emptyPharmacyForm)
        setPharmacyErrors({});
        setPharmacySubmitError("");
    }

    function validatePharmacyErrors()
    {
        const errors = {};
        const name = pharmacyForm.name.trim();
        const phone = pharmacyForm.phone.trim();
        const city = pharmacyForm.city.trim();
        const region = pharmacyForm.region.trim();
        const latitude = Number(pharmacyForm.latitude);
        const longitude = Number(pharmacyForm.longitude);

        if (!name) 
            errors.name = "Pharmacy name is required";
        if (!phone)
            errors.phone = "Phone number is required";
        else if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) 
            errors.phone = "invalid phone number"
        if (!city)
            errors.city = "City is required"
        if (!region)
            errors.region = "City is required"

        return (errors);
    }

    function handlePharmacySubmit(event)
    {
        event.preventDefault();
        const validationErrors = validatePharmacyErrors()

        setPharmacyErrors(validationErrors);
    }

    function handlePharmacyFormChange(event)
    {
        const {name, value} = event.target;
        setPharmacyForm((current => ({...current, [name]: value})));
        setPharmacyErrors((current) => ({...current, [name]: ""}));
    }

  return (
    <div className="min-h-screen">
        <NavBar logged={logged} onLogout={handleLogout}/>

        <main className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <section className="grid items-center gap-12 pb-6 pt-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-10">
            <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 shadow-sm backdrop-blur">
                    <span className="material-symbols-outlined !text-base">verified</span>
                    Verified pharmacy network
                </div>

                <h1 className="mt-6 max-w-xl text-5xl font-black leading-[0.95] tracking-[-0.06em] text-slate-900 xl:text-6xl">
                    Instant access to
                    <span className="mt-2 block text-emerald-600">care that never sleeps.</span>
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                    Locate pharmacies nearby, compare live availability, check medication stock in real time,
                    and speak with a licensed pharmacist whenever you need trusted guidance.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                    <button className="rounded-2xl bg-emerald-700 px-7 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-800">
                    Find nearby care
                    </button>
                    {role === 'pharmacy' &&
                            <button onClick={() => {setShowPharmacyForm(true)}} className="bg-mist-200 rounded-2xl bg-emerald-700 px-7 py-4 text-base font-semibold  shadow-lg shadow-emerald-200 transition ">
                                List my pharmacy
                            </button> 
                    }
                </div>

                <div className="mt-10 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2">
                    {[
                    { icon: "schedule", label: "Real-time hours" },
                    { icon: "inventory_2", label: "Live stock checks" },
                    ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 rounded-2xl bg-white/70 p-3 shadow-sm ring-1 ring-slate-200/80">
                        <span className="material-symbols-outlined !text-2xl text-emerald-600">{item.icon}</span>
                        <span className="text-sm font-medium text-slate-700">{item.label}</span>
                    </div>
                    ))}
                </div>
            </div>

            <NearbyPharmacy closest={closest} closestCount={closestCount}/>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2">
            {[
            { value: "24/7", label: "Round-the-clock availability" },
            { value: pharmacyCount, label: "Verified local pharmacies" },
            ].map((stat) => (
            <div key={stat.label} className="rounded-[1.75rem] border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-sm">
                <p className="text-3xl font-black tracking-[-0.05em] text-slate-900">{stat.value}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{stat.label}</p>
            </div>
            ))}
        </section>

        <section id="services" className="mt-20 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">How it works</p>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-slate-900">A simpler way to find trusted care.</h2>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
                From emergency needs to routine refills, CareLink connects you with the right pharmacy at the right time with less waiting and more clarity.
            </p>

            <div className="mt-8 space-y-4">
                {[
                { title: "Search nearby", text: "Filter medicaments by price and distance" },
                { title: "Compare availability", text: "See live stock  before you leave home." },
                { title: "Don't waste time", text: "Check Open pharmacies near you" },
                ].map((item, index) => (
                <div key={item.title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-700">
                    {index + 1}
                    </div>
                    <div>
                    <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{item.text}</p>
                    </div>
                </div>
                ))}
            </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <span className="material-symbols-outlined !text-3xl text-emerald-600">local_pharmacy</span>
                <h3 className="mt-4 text-2xl font-bold text-slate-900">Pharmacy finder</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">Discover nearby pharmacies with transparent hours, and stock updates.</p>
                <a href="#" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">Explore map <span className="material-symbols-outlined !text-base">arrow_forward</span></a>
            </article>

            <article className="rounded-[1.75rem] bg-slate-900 p-6 text-white shadow-lg shadow-slate-200">
                <span className="material-symbols-outlined !text-3xl text-emerald-300">video_call</span>
                <h3 className="mt-4 text-2xl font-bold">Pharmacist consult</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">Speak with your local pahrmacist for perspictions and stock updates</p>
                <a href="#" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">Chat with pharamacist <span className="material-symbols-outlined !text-base">arrow_forward</span></a>
            </article>

            <article className="rounded-[1.75rem] bg-emerald-600 p-6 text-white shadow-lg shadow-emerald-200 md:col-span-2">
                <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm uppercase tracking-[0.22em] text-emerald-100">Emergency support</p>
                    <h3 className="mt-3 text-3xl font-black tracking-[-0.05em]">Medication access when it matters most.</h3>
                </div>
                <span className="material-symbols-outlined !text-4xl text-emerald-100">medical_services</span>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50">Our network prioritizes urgent prescription fulfillment and on-call pharmacist guidance at selected 24/7 locations.</p>
            </article>
            </div>
        </section>

        <section id="support" className="mt-18 pb-6 pt-16">
            <div className="rounded-[2rem] bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-900 px-8 py-10 text-white shadow-[0_24px_60px_rgba(16,185,129,0.18)] lg:px-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">Ready when you are</p>
                <h2 className="mt-3 text-4xl font-black tracking-[-0.06em]">Find fast, reliable care in minutes.</h2>
                </div>
                <button className="rounded-2xl bg-white px-6 py-3.5 text-base font-semibold text-slate-900 transition hover:bg-emerald-50">
                Search pharmacies
                </button>
            </div>
            </div>
        </section>
        </main>
        {showPharmacyForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-300/30">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-700">Pharmacy profile</p>
                            <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] text-slate-900">List your pharmacy</h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setShowPharmacyForm(false);
                                resetPharmacyForm();
                            }}
                            className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                            aria-label="Close pharmacy form"
                        >
                            <span className="material-symbols-outlined !text-2xl">close</span>
                        </button>
                    </div>

                    <form onSubmit={handlePharmacySubmit} className="mt-6 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700">Pharmacy name</label>
                                <input
                                    name="name"
                                    value={pharmacyForm.name}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="CareLink Pharmacy"
                                />
                                {pharmacyErrors.name && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.name}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Phone</label>
                                <input
                                    name="phone"
                                    value={pharmacyForm.phone}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="+212 5xx xxx xxx"
                                />
                                {pharmacyErrors.phone && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.phone}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">City</label>
                                <input
                                    name="city"
                                    value={pharmacyForm.city}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="Casablanca"
                                />
                                {pharmacyErrors.city && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.city}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Region</label>
                                <input
                                    name="region"
                                    value={pharmacyForm.region}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="Grand Casablanca"
                                />
                                {pharmacyErrors.region && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.region}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Latitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    name="latitude"
                                    value={pharmacyForm.latitude}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="33.5731"
                                />
                                {pharmacyErrors.latitude && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.latitude}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Longitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    name="longitude"
                                    value={pharmacyForm.longitude}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
                                    placeholder="-7.5898"
                                />
                                {pharmacyErrors.longitude && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.longitude}</p>}
                            </div>
                        </div>

                        {pharmacySubmitError && (
                            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {pharmacySubmitError}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowPharmacyForm(false);
                                    resetPharmacyForm();
                                }}
                                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmittingPharmacy}
                                className="rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
                            >
                                {isSubmittingPharmacy ? "Submitting..." : "Submit pharmacy"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
}
