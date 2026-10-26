"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { moroccoRegions } from "@/tools/regions";
import DropDown from "./Dropdown";

export type PharmacyFormValues = {
  name: string;
  phone: string;
  city: string;
  region: string;
  latitude: string;
  longitude: string;
  ownerFirstName: string;
  ownerLastName: string;
};

type PhPopUpProps = {
  open: boolean;
  initialValues: PharmacyFormValues;
  onClose: () => void;
  onSave: (values: PharmacyFormValues) => void;
};

type EditableField =
  "name" | "phone" | "city" | "region" | "latitude" | "longitude";

type FormErrors = Partial<Record<EditableField, string>>;

const inputBase =
  "w-full rounded-xl border border-(--borders) bg-white px-4 py-3 text-sm text-(--text-primary) outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-emerald-100";
const readOnlyInput =
  "w-full cursor-not-allowed rounded-xl border border-(--borders) bg-slate-100 px-4 py-3 text-sm text-(--text-caption) outline-none";
const phonePattern = /^\+?[0-9\s().-]+$/;
const regionOptions = Array.from(moroccoRegions.keys());

export default function PhPopUp({
  open,
  initialValues,
  onClose,
  onSave,
}: PhPopUpProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [region, setRegion] = useState(initialValues.region);
  const [cities, setCities] = useState<string[]>(
    moroccoRegions.get(initialValues.region) ?? [],
  );
  const [city, setCity] = useState(initialValues.city);

  useEffect(() => {
    if (!open) return;

    setValues(initialValues);
    setErrors({});
    setRegion(initialValues.region);
    setCity(initialValues.city);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [initialValues, onClose, open]);

  useEffect(() => {
    const nextCities = moroccoRegions.get(region) ?? [];
    setCities(nextCities);
    setCity((currentCity) =>
      nextCities.includes(currentCity) ? currentCity : (nextCities[0] ?? ""),
    );
    setValues((currentValues) =>
      nextCities.includes(currentValues.city)
        ? currentValues
        : { ...currentValues, city: nextCities[0] ?? "" },
    );
  }, [region]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Pharmacy name is required.";
    }

    if (!values.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!phonePattern.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    } else {
      const digitCount = values.phone.replace("+-() ", "").length;
      if (digitCount < 8 || digitCount > 15) {
        nextErrors.phone = "Phone number must contain 10 to 15 digits.";
      }
    }

    if (!values.city.trim()) nextErrors.city = "City is required.";
    if (!values.region.trim()) nextErrors.region = "Region is required.";

    const latitude = Number(values.latitude);
    if (!values.latitude.trim()) {
      nextErrors.latitude = "Latitude is required.";
    } else if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      nextErrors.latitude = "Latitude must be between -90 and 90.";
    }

    const longitude = Number(values.longitude);
    if (!values.longitude.trim()) {
      nextErrors.longitude = "Longitude is required.";
    } else if (
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      nextErrors.longitude = "Longitude must be between -180 and 180.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      ...values,
      name: values.name.trim(),
      phone: values.phone.trim(),
      city: city.trim(),
      region: region.trim(),
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    });
  };

  const updateField = (field: EditableField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 px-4 py-8 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mx-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-(--borders) bg-(--background)">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-(--borders) bg-(--background) px-6 py-5">
          <div>
            <h2 className="text-2xl font-semibold text-(--text-primary)">
              Edit Pharmacy Profile
            </h2>
            <p className="mt-1 text-sm text-(--text-caption)">
              Pharmacy details can be updated here. Owner details are read-only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-(--text-caption) transition hover:bg-white hover:text-(--text-primary)"
            aria-label="Close pharmacy edit profile popup"
          >
            <X size={18} />
          </button>
        </div>

        <form className="space-y-5 px-6 py-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <EditableInput
              label="Pharmacy Name"
              value={values.name}
              error={errors.name}
              onChange={(value) => updateField("name", value)}
            />
            <EditableInput
              label="Phone Number"
              type="tel"
              value={values.phone}
              error={errors.phone}
              onChange={(value) => updateField("phone", value)}
            />
            <LocationSelect
              label="City"
              option={cities}
              value={city}
              error={errors.city}
              onChange={(value) => {
                setCity(value);
                updateField("city", value);
              }}
            />
            <LocationSelect
              label="Region"
              option={regionOptions}
              value={region}
              error={errors.region}
              onChange={(value) => {
                setRegion(value);
                updateField("region", value);
              }}
            />
            <EditableInput
              label="Latitude"
              type="number"
              step="any"
              value={values.latitude}
              error={errors.latitude}
              onChange={(value) => updateField("latitude", value)}
            />
            <EditableInput
              label="Longitude"
              type="number"
              step="any"
              value={values.longitude}
              error={errors.longitude}
              onChange={(value) => updateField("longitude", value)}
            />
          </div>

          <div className="space-y-4 border-t border-(--borders) pt-5">
            <h3 className="text-sm font-semibold text-(--text-primary)">
              Owner details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <ReadOnlyInput
                label="Owner First Name"
                value={values.ownerFirstName}
              />
              <ReadOnlyInput
                label="Owner Last Name"
                value={values.ownerLastName}
              />
            </div>
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-(--borders) px-5 text-sm font-medium text-(--text-caption) transition hover:bg-white hover:text-(--text-primary)"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-(--primary) px-5 text-sm font-medium text-white transition hover:opacity-95"
            >
              <Save size={16} />
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditableInput({
  label,
  type = "text",
  step,
  value,
  error,
  onChange,
}: {
  label: string;
  type?: string;
  step?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-(--text-primary)">{label}</span>
      <input
        className={`${inputBase} ${error ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}
        type={type}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <FieldError message={error} />}
    </label>
  );
}

function ReadOnlyInput({ label, value }: { label: string; value: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-(--text-primary)">{label}</span>
      <input
        className={readOnlyInput}
        value={value}
        readOnly
        aria-readonly="true"
      />
    </label>
  );
}

function LocationSelect({
  label,
  option,
  value,
  error,
  onChange,
}: {
  label: string;
  option: string[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-(--text-primary)">{label}</span>
      <DropDown
        option={option}
        selected={value}
        setSelected={onChange}
        className={`flex items-center justify-between text-left ${inputBase} ${error ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}
      />
      {error && <FieldError message={error} />}
    </label>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <span className="text-xs text-red-600" role="alert">
      {message}
    </span>
  );
}
