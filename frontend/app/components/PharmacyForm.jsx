"use client";

import { useEffect, useState } from "react";


const emptyPharmacyForm = {
    name: "",
    phone: "",
    city: "",
    region: "",
    latitude: "",
    longitude: "",
};

export default function PharmacyForm({setShowPharmacyForm})
{
    const [pharmacyErrors, setPharmacyErrors] = useState({});
    const [pharmacyForm, setPharmacyForm] = useState(emptyPharmacyForm)
    const [pharmacySubmitError, setPharmacySubmitError ] = useState("")
    const [isSubmittingPharmacy, setIsSubmittingPharmacy] = useState(false)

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
    )
}