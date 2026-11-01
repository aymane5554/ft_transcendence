"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { moroccoRegions } from "@/tools/regions";
import { inter, poppins } from "@/app/fonts";
import DropDown from "./Dropdown";
import { set_toast } from "@/utils/toast";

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
  showPharmacyForm: boolean;
};
export default function PharmacyForm({setShowPharmacyForm, showPharmacyForm } : PharmacyFormProps)
{
    const router = useRouter();

    const [pharmacyErrors, setPharmacyErrors] = useState<PharmacyFormErrors>({});
    const [pharmacyForm, setPharmacyForm] = useState(emptyPharmacyForm)
    const [pharmacySubmitError, setPharmacySubmitError ] = useState("")
    const [isSubmittingPharmacy, setIsSubmittingPharmacy] = useState(false)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [uploadedAvatarId, setUploadedAvatarId] = useState<string | null>(null)
    
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    const formRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setCity(cities[0])
        setCities(moroccoRegions.get(region)!)
    }, [region, cities])


    useEffect(
        () => {
            if (!showPharmacyForm)
                return;


            document.addEventListener("click", (e) => {
                if (formRef.current && !formRef.current.contains(e.target as Node))
                {
                    setShowPharmacyForm(false);
                }
            } )
            return () => {
                document.removeEventListener("click", (e) => {
                if (formRef.current && !formRef.current.contains(e.target as Node))
                {
                    setShowPharmacyForm(false);
                    
                }
            } )
            }
        }, [showPharmacyForm]);


    function resetPharmacyForm()
    {
        setPharmacyForm(emptyPharmacyForm)
        setAvatarFile(null)
        setAvatarPreview(null)
        setUploadedAvatarId(null)
        setPharmacyErrors({});
        setPharmacySubmitError("");
    }

    async function deleteUploadedFile(fileId: string | null)
    {
        if (!fileId) return;

        try {
            const uploadUrl = process.env.NEXT_PUBLIC_UPLOAD_URL ?? "http://localhost:9000";
            await fetch(`${uploadUrl}/file/${fileId}`, {
                method: "DELETE",
                credentials: "include",
            });

        } catch {
        }
    }

    useEffect(() => {
        return () => {
            if (avatarPreview?.startsWith("blob:")) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>)
    {
        const file = event.target.files?.[0];
        if (!file) {
            setAvatarFile(null);
            setAvatarPreview(null);
            return;
        }

        if (!file.type.startsWith("image/")) {
            setPharmacySubmitError("Please upload a valid image file.");
            return;
        }

        setAvatarFile(file);
        setPharmacySubmitError("");
        const previewUrl = URL.createObjectURL(file);
        setAvatarPreview((currentPreview) => {
            if (currentPreview?.startsWith("blob:")) {
                URL.revokeObjectURL(currentPreview);
            }
            return previewUrl;
        });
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

    async function sendFileUpload(): Promise<string | null>
    {
        if (!avatarFile)
            return null;

        const formData = new FormData();
        formData.append("file", avatarFile);

        try {
            const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL ?? "http://localhost:9000"}/upload-pharmacy-picture`, {
                method: "POST",
                credentials: "include",
                body: formData,
            });

            const uploaded = await uploadRes.json();
            if (!uploadRes.ok) {
                console.error("Pharmacy avatar upload failed:", uploaded);
                setPharmacySubmitError(uploaded.detail || "Failed to upload pharmacy image.");
                return null;
            }

            return uploaded.file_id ?? null;
        } catch (error) {
            console.error("Pharmacy avatar upload error:", error);
            setPharmacySubmitError("Failed to upload pharmacy image.");
            return null;
        }
    }

    async function notifyAnalytics() {
        try {
            await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch {
            set_toast("Analytics server error", 0)
        }
    }

    async function notification()
    {
        try{

            const notif = await fetch("http://notifications:4040/notifications/internal/broadcast/new_pharmacy",
                {
                    method: 'post',
                    headers: { "x-internal-secret": process.env.INTERNAL_SECRET_NOTIF ?? "",
                        "Content-Type": "application/json"
                     },
                    body: JSON.stringify({ city: city, message: `Pharmacy Request will be under review`})
        });

            if (!notif.ok)
            {
                const json = await notif.json();
                throw new Error(json?.error?.message ?? json?.message ??  "Notif server Error");
            }
        }catch (err: any)
        {
            set_toast(err.message, 0)
        }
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

        let uploadedFileId: string | null = uploadedAvatarId;

        try{
            if (avatarFile) {
                uploadedFileId = await sendFileUpload();
                if (!uploadedFileId) {
                    setIsSubmittingPharmacy(false);
                    setPharmacySubmitError("Failed to upload your image")
                    return;
                }
                setUploadedAvatarId(uploadedFileId);
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_HOME_BACKEND}/api/pharmacies`, {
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
                    avatar_id: uploadedFileId,
                }),
            });
            const data = await response.json();
            if (!response.ok)
            {
                if (uploadedFileId) {
                    await deleteUploadedFile(uploadedFileId);
                    setUploadedAvatarId(null);
                }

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

            notifyAnalytics()
            notification()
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
            if (uploadedFileId) {
                await deleteUploadedFile(uploadedFileId);
                setUploadedAvatarId(null);
            }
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
        <div className={`${inter.className} fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/45 px-4 py-4 backdrop-blur-sm sm:items-center sm:py-8`}>
            <div ref={formRef} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:max-h-[85vh]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className={`${poppins.className} text-sm font-semibold uppercase tracking-wide text-emerald-700`}>Pharmacy profile</p>
                            <h2 className={`${poppins.className} mt-2 text-3xl font-black tracking-wide text-slate-900`}>List your pharmacy</h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setShowPharmacyForm(false);
                                resetPharmacyForm();
                            }}
                            className="rounded-full text-red-500 hover:border-red-800"
                            aria-label="Close pharmacy form"
                        >
                            <span className="material-symbols-outlined !text-2xl">close</span>
                        </button>
                    </div>

                    <form onSubmit={handlePharmacySubmit } className="mt-6 space-y-5">

                        <div >
                            <div className="pt-3 pb-3 p-2 bg-mist-100 rounded-2xl">
                                <h3 className={`${poppins.className} pt-1 font-bold text-xl tracking-wide pb-3`}>
                                    Administrative Information
                                </h3>
                                <div className="grid gap-4 md:grid-cols-2 p-2">
                                    <div>
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="patente">Patente</label>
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

                                    <div >
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="rc">Rc</label>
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

                                    <div className="md:col-span-2">
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="inpe">Inpe</label>
                                        <input
                                            id="inpe"
                                            name="inpe"
                                            value={pharmacyForm.inpe}
                                            onChange={handlePharmacyFormChange}
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                            placeholder="Enter your INPE number"
                                        />
                                        {pharmacyErrors.inpe && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.inpe}</p>}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="pt-5 pb-5 p-2 border border-mist-300 mt-4 rounded-2xl ">
                                <h3 className={`${poppins.className} font-bold text-xl tracking-wide pb-3`}>Personnal Information</h3>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="sm:col-span-2 justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="h-16 w-16 overflow-hidden rounded-full border-4 border-white ">
                                                    {avatarPreview && (
                                                        <img src={avatarPreview} alt="Pharmacy avatar preview" className="h-full w-full object-cover" />
                                                    ) }
                                                </div>

                                                <label
                                                    htmlFor="pharmacy-avatar"
                                                    className="absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-emerald-700 text-white  hover:bg-emerald-800"
                                                >
                                                    <input
                                                        id="pharmacy-avatar"
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleAvatarChange}
                                                        className="hidden"
                                                    />
                                                    <span className="material-symbols-outlined !text-sm">add_a_photo</span>
                                                </label>
                                            </div>
                                            
                                            <p className={`${inter.className} text-sm font-semibold text-slate-700`}>Profile photo</p>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="name">Pharmacy name</label>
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
                                    
                                    <div >
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="phone">Phone</label>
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
                                    <div >
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="link">Google map Link</label>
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

                                    <div>
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`}>Region</label>
                                        <DropDown option={Array.from(moroccoRegions.keys())} selected={region} setSelected={setRegion} />
                                        {pharmacyErrors.region && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.region}</p>}
                                    </div>
                                    
                                    <div>
                                        <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="city">City</label>
                                        <DropDown option={cities} selected={city} setSelected={setCity} />
                                        {pharmacyErrors.city && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.city}</p>}
                                    </div>
                                    
                                    
                                </div>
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