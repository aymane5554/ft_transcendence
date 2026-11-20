"use client";

import { useState, useEffect, useRef } from "react";
import { z } from "zod";
import { moroccoRegions } from "@/tools/regions";
import { inter, poppins } from "@/app/fonts";
import DropDown from "./Dropdown";
import { set_toast } from "@/utils/toast";

function isGoogleMapsLink(link: string) {
    try {
        const u = new URL(link);
        const h = u.hostname.toLowerCase();
        return (
            u.protocol === "https:" &&
            (h === "maps.app.goo.gl" ||
                h === "goo.gl" ||
                ((h === "google.com" || h.endsWith(".google.com")) && u.pathname.startsWith("/maps")))
        );
    } catch {
        return false;
    }
}

const pharmacySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Pharmacy name is required")
        .regex(/^\p{L}+(?:[ -]\p{L}+)*$/u, "Invalid name"),
    phone: z
        .string()
        .trim()
        .min(1, "Phone number is required")
        .regex(/^\d{10}$/, "invalid phone number"),
    city: z.string().trim().min(1, "City is required"),
    region: z.string().trim().min(1, "Region is required"),
    link: z
        .string()
        .trim()
        .min(1, "Google map link is required")
        .refine(isGoogleMapsLink, "Please enter a valid Google Maps link"),
});

type PharmacyFormErrors = Partial<Record<keyof z.input<typeof pharmacySchema>, string>>;

const emptyPharmacyForm = {
    name: "",
    phone: "",
    link: "",
};

type PharmacyFormProps = {
    setShowPharmacyForm: React.Dispatch<React.SetStateAction<boolean>>;
    showPharmacyForm: boolean;
    onSubmitted?: () => void;
};

export default function PharmacyForm({ setShowPharmacyForm, showPharmacyForm, onSubmitted }: PharmacyFormProps) {
    const [pharmacyErrors, setPharmacyErrors] = useState<PharmacyFormErrors>({});
    const [pharmacyForm, setPharmacyForm] = useState(emptyPharmacyForm);
    const [pharmacySubmitError, setPharmacySubmitError] = useState("");
    const [isSubmittingPharmacy, setIsSubmittingPharmacy] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [uploadedAvatarId, setUploadedAvatarId] = useState<string | null>(null);

    const regions = Array.from(moroccoRegions.keys());
    const [region, setRegion] = useState<string>(regions[0]);
    const cities = moroccoRegions.get(region) ?? [];
    const [city, setCity] = useState<string>(cities[0]);

    const formRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setCity((moroccoRegions.get(region) ?? [])[0]);
    }, [region]);

    useEffect(() => {
        if (!showPharmacyForm) return;

        const onDown = (e: MouseEvent) => {
            if (formRef.current && !formRef.current.contains(e.target as Node)) setShowPharmacyForm(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [showPharmacyForm]);

    function resetPharmacyForm() {
        setPharmacyForm(emptyPharmacyForm);
        setAvatarFile(null);
        setAvatarPreview(null);
        setUploadedAvatarId(null);
        setPharmacyErrors({});
        setPharmacySubmitError("");
    }

    async function deleteUploadedFile(fileId: string | null) {
        if (!fileId) return;

        try {
            const uploadUrl = process.env.NEXT_PUBLIC_UPLOAD_URL ?? "http://localhost:9000";
            await fetch(`${uploadUrl}/file/${fileId}`, {
                method: "DELETE",
                credentials: "include",
            });
        } catch {}
    }

    useEffect(() => {
        return () => {
            if (avatarPreview?.startsWith("blob:")) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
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

    function validatePharmacy() {
        const result = pharmacySchema.safeParse({ ...pharmacyForm, city, region });
        if (result.success) return { data: result.data, errors: null };

        const errors: PharmacyFormErrors = {};
        for (const issue of result.error.issues) {
            const key = issue.path[0] as keyof PharmacyFormErrors;
            if (!errors[key]) errors[key] = issue.message;
        }
        return { data: null, errors };
    }

    async function sendFileUpload(): Promise<string | null> {
        if (!avatarFile) return null;

        const formData = new FormData();
        formData.append("file", avatarFile);

        try {
            const uploadRes = await fetch(
                `${process.env.NEXT_PUBLIC_UPLOAD_URL ?? "http://localhost:9000"}/upload-pharmacy-picture`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                },
            );

            const uploaded = await uploadRes.json();
            if (!uploadRes.ok) {
                setPharmacySubmitError(uploaded.detail || "Failed to upload pharmacy image.");
                return null;
            }

            const fileId = uploaded.file_id ?? null;
            if (!fileId) {
                setPharmacySubmitError("Failed to upload pharmacy image.");
            }
            return fileId;
        } catch (error) {
            setPharmacySubmitError("Failed to upload pharmacy image.");
            return null;
        }
    }

    async function handlePharmacySubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const { data: validated, errors } = validatePharmacy();
        if (!validated) {
            setPharmacyErrors(errors);
            return;
        }
        setPharmacyErrors({});

        setIsSubmittingPharmacy(true);
        setPharmacySubmitError("");

        let uploadedFileId: string | null = uploadedAvatarId;

        try {
            if (avatarFile) {
                uploadedFileId = await sendFileUpload();
                if (!uploadedFileId) {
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
                // validated is already trimmed: name, phone, city, region, link
                body: JSON.stringify({
                    ...validated,
                    avatar_id: uploadedFileId,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                if (uploadedFileId) {
                    await deleteUploadedFile(uploadedFileId);
                    setUploadedAvatarId(null);
                }

                if (data.errors && Object.keys(data.errors).length > 0) {
                    setPharmacyErrors(data.errors);
                } else {
                    setPharmacySubmitError(data.message || "Unable to list pharmacy");
                }
                return;
            }
            set_toast("Pharmacy created Successfully", 1);

            setShowPharmacyForm(false);
            resetPharmacyForm();
            onSubmitted?.();
        } catch {
            if (uploadedFileId) {
                await deleteUploadedFile(uploadedFileId);
                setUploadedAvatarId(null);
            }
            setPharmacySubmitError("Something went wrong while submitting your pharmacy.");
        } finally {
            setIsSubmittingPharmacy(false);
        }
    }

    function handlePharmacyFormChange(event: React.ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;
        setPharmacyForm((current) => ({ ...current, [name]: value }));
        setPharmacyErrors((current) => ({ ...current, [name]: "" }));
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

                <form onSubmit={handlePharmacySubmit} className="mt-6 space-y-5">
                    <div className="pt-5 pb-5 p-2 border border-mist-300 rounded-2xl">
                        <h3 className={`${poppins.className} font-bold text-xl tracking-wide pb-3`}>Personal Information</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="sm:col-span-2 justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="h-16 w-16 overflow-hidden rounded-full border-4 border-white">
                                            {avatarPreview && (
                                                <img src={avatarPreview} alt="Pharmacy avatar preview" className="h-full w-full object-cover" />
                                            )}
                                        </div>

                                        <label
                                            htmlFor="pharmacy-avatar"
                                            className="absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-800"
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

                            <div>
                                <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="phone">Phone</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    value={pharmacyForm.phone}
                                    onChange={handlePharmacyFormChange}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:bg-white"
                                    placeholder="06xxxxxxxx"
                                />
                                {pharmacyErrors.phone && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.phone}</p>}
                            </div>

                            <div>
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
                                <DropDown option={regions} selected={region} setSelected={setRegion} />
                                {pharmacyErrors.region && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.region}</p>}
                            </div>

                            <div>
                                <label className={`${inter.className} mb-2 block text-sm font-medium text-slate-700`} htmlFor="city">City</label>
                                <DropDown option={cities} selected={city} setSelected={setCity} />
                                {pharmacyErrors.city && <p className="mt-1 text-sm text-rose-600">{pharmacyErrors.city}</p>}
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
    );
}