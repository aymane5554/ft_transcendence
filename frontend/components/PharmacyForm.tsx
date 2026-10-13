"use client";

import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { moroccoRegions } from "@/tools/regions";
import DropDown from "./Dropdown";

const emptyPharmacyForm = {
    name: "",
    inpe: "",
    rc: "",
    patente: "",
    phone: "",
    city: "",
    region: "",
    link: "",

};

type PharmacyFormErrors = {
    name?: string,
    inpe?: string,
    rc?: string,
    patente?: string,
    phone?: string,
    city?: string,
    region?: string,
    link?: string,
}

type PharmacyFormProps = {
  setShowPharmacyForm: React.Dispatch<React.SetStateAction<boolean>>;
};
export default function PharmacyForm({setShowPharmacyForm } : PharmacyFormProps)
{
    const router = useRouter();

    const [pharmacyErrors, setPharmacyErrors] = useState<PharmacyFormErrors>({});
    const [pharmacyForm, setPharmacyForm] = useState(emptyPharmacyForm)
    const [pharmacySubmitError, setPharmacySubmitError ] = useState("")
    const [isSubmittingPharmacy, setIsSubmittingPharmacy] = useState(false)
    
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    useEffect(() => {
        setCity(cities[0])
        setCities(moroccoRegions.get(region)!)
    }, [region, cities])

    function resetPharmacyForm()
    {
        setPharmacyForm(emptyPharmacyForm)
        setPharmacyErrors({});
        setPharmacySubmitError("");
    }

    function validatePharmacyErrors ()  : PharmacyFormErrors
    {
        const errors : PharmacyFormErrors = {};
        const name = pharmacyForm.name.trim() ||  "";
        const phone = pharmacyForm.phone.trim() || "";
        const selectedCity = city.trim() || "";
        const selectedRegion = region.trim() || "";
        const link = pharmacyForm.link.trim() || "";

        const patente = pharmacyForm.patente.trim() || "";
        const rc = pharmacyForm.rc?.trim() || "";
        const inpe = pharmacyForm.inpe?.trim() || "";




        if (!name) 
            errors.name = "Pharmacy name is required";
        if (!phone)
            errors.phone = "Phone number is required";
        else if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) 
            errors.phone = "invalid phone number"
        if (!selectedCity)
            errors.city = "City is required"
        if (!patente)
            errors.patente = "Patente is required"
        if (!rc)
            errors.rc = "Rc is required"
        if (!inpe)
            errors.inpe = "Inpe is required"

        if (!selectedRegion)
            errors.region = "Region is required"
        if (!link)
            errors.link = "Google map link is required"
        else {
            try {
                const linkUrl = new URL(link);
                const isGoogleMapsLink =
                    linkUrl.hostname === "maps.app.goo.gl" ||
                    (linkUrl.hostname.endsWith("google.com") && linkUrl.pathname.startsWith("/maps")) ||
                    (linkUrl.hostname === "goo.gl" && linkUrl.pathname.startsWith("/maps"));

                if (!isGoogleMapsLink)
                    errors.link = "Please enter a valid Google Maps link";
            } catch {
                errors.link = "Please enter a valid Google Maps link";
            }
        }

        return (errors);
    }

    async function handlePharmacySubmit(event : React.SubmitEvent<HTMLFormElement>)
    {
        event.preventDefault();
        const validationErrors = validatePharmacyErrors()

        setPharmacyErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0)
            return;

        setIsSubmittingPharmacy(true);
        setPharmacySubmitError("");
        try{
            const response = await fetch("http://localhost:3002/api/pharmacies", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    name: pharmacyForm.name.trim(),
                    phone: pharmacyForm.phone.trim(),
                    city: city.trim(),
                    region: region.trim(),
                    link: pharmacyForm.link.trim(),
                    patente: pharmacyForm.patente.trim(),
                    inpe: pharmacyForm.inpe.trim(),
                    rc: pharmacyForm.rc.trim(),
                }),
            });
            const data = await response.json();
            if (!response.ok)
            {
                if (data.errors && Object.keys(data.errors).length > 0)
                {
                    setPharmacyErrors(data.errors)
                }
                else
                {
                    setPharmacySubmitError(data.message || "Unable to list pharmacy")
                }
                return;
            }

            toast.success("Pharmacy request created successfully", {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: true,
                style: {
                    background: "#10b981",
                    color: "#fff",
                    fontWeight: 700,
                },
            });

            setShowPharmacyForm(false)
            resetPharmacyForm();
            router.refresh();
        }
        catch (error) {
            console.error("Failed to list pharmacy:", error);
            setPharmacySubmitError("Something went wrong while submitting your pharmacy.");
        } finally {
            setIsSubmittingPharmacy(false);
        }
    }

    function handlePharmacyFormChange(event : React.ChangeEvent<HTMLInputElement>)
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
                            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                            aria-label="Close pharmacy form"
                        >
                            <span className="material-symbols-outlined !text-2xl">close</span>
                        </button>
                    </div>

                    <form onSubmit={handlePharmacySubmit } className="mt-6 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="name">Pharmacy name</label>
                                <input
                                    id="name"
                                    name="name"
                                    value={pharmacyForm.name}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="CareLink Pharmacy"
                                />
                                {pharmacyErrors.name && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.name}</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="patente">Patente</label>
                                <input
                                    id="patente"
                                    name="patente"
                                    value={pharmacyForm.patente}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="Enter your Patente number"
                                />
                                {pharmacyErrors.patente && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.patente}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="rc">Rc</label>
                                <input
                                    id="rc"
                                    name="rc"
                                    value={pharmacyForm.rc}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="Enter your rc number"
                                />
                                {pharmacyErrors.rc && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.rc}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="inpe">Inpe</label>
                                <input
                                    id="inpe"
                                    name="inpe"
                                    value={pharmacyForm.inpe}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="Enter your Patente number"
                                />
                                {pharmacyErrors.inpe && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.inpe}</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="phone">Phone</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    value={pharmacyForm.phone}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="+212 5xx xxx xxx"
                                />
                                {pharmacyErrors.phone && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.phone}</p>}
                            </div>


                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">Region</label>
                                <DropDown option={Array.from(moroccoRegions.keys())} selected={region} setSelected={setRegion} />
                                {pharmacyErrors.region && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.region}</p>}
                            </div>
                            
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="city">City</label>
                                <DropDown option={cities} selected={city} setSelected={setCity} />
                                {pharmacyErrors.city && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.city}</p>}
                            </div>
                            
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="link">Google map Link</label>
                                <input
                                    id="link"
                                    name="link"
                                    value={pharmacyForm.link}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="https://maps.app.goo.gl/******"
                                />
                                {pharmacyErrors.link && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.link}</p>}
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
                                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmittingPharmacy}
                                className="rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
                            >
                                {isSubmittingPharmacy ? "Submitting..." : "Submit pharmacy"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
    )
}