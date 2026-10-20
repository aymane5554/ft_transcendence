"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Save, X } from "lucide-react";
import { moroccoRegions } from "@/tools/regions";
import DropDown from "./Dropdown";

export type ProfileFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  region: string;
};

type PopUpProps = {
  open: boolean;
  initialValues: ProfileFormValues;
  onClose: () => void;
  onSave: (values: ProfileFormValues) => void;
};

const inputBase =
  "w-full rounded-xl border border-[var(--borders)] bg-white px-4 py-3 text-sm text-(--text-primary) outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-emerald-100";
const namePattern = /^\p{L}+(?:[ -]\p{L}+)*$/u;
const phonePattern = /^\+?[0-9\s().-]+$/;
const regionOptions = Array.from(moroccoRegions.keys());

export default function PopUp({
  open,
  initialValues,
  onClose,
  onSave,
}: PopUpProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProfileFormValues, string>>
  >({});
  const [region, setRegion] = useState(initialValues.region);
  const [cities, setCities] = useState<string[]>(
    moroccoRegions.get(initialValues.region) ?? [],
  );
  const [city, setCity] = useState(initialValues.city);

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(initialValues);
    setErrors({});
    setRegion(initialValues.region);
    setCity(initialValues.city);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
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

  if (!open) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof ProfileFormValues, string>> = {};

    if (!values.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    } else if (!namePattern.test(values.firstName.trim())) {
      nextErrors.firstName = "First name must contain letters only.";
    }

    if (!values.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    } else if (!namePattern.test(values.lastName.trim())) {
      nextErrors.lastName = "Last name must contain letters only.";
    }

    if (!values.city.trim()) {
      nextErrors.city = "city is required.";
    } else if (!namePattern.test(values.city.trim())) {
      nextErrors.city = "city must contain letters only.";
    }

    if (!values.region.trim()) {
      nextErrors.region = "region is required.";
    } else if (!namePattern.test(values.region.trim())) {
      nextErrors.region = "region must contain letters only.";
    }

    if (!values.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!phonePattern.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    } else {
      const digitCount = values.phone.replace(/\D/g, "").length;

      if (digitCount < 7 || digitCount > 15) {
        nextErrors.phone = "Phone number must contain 7 to 15 digits.";
      }
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSave({ ...values, city, region });
  };

  const updateField = (field: keyof ProfileFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm overflow-y-auto"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="mx-auto w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-(--borders) bg-(--background)">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-(--borders) bg-(--background) px-6 py-5">
          <div>
            <h2 className="mt-1 text-2xl font-semibold text-(--text-primary)">
              Edit Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-(--text-caption) transition hover:bg-white hover:text-(--text-primary)"
            aria-label="Close edit profile popup"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-6">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First Name">
                <input
                  className={`${inputBase} ${errors.firstName ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}

                  value={values.firstName}
                  onChange={(event) =>
                    updateField("firstName", event.target.value)
                  }
                  placeholder="First name"
                />
                {errors.firstName && <FieldError message={errors.firstName} />}
              </Field>
              <Field label="Last Name">
                <input
                  className={`${inputBase} ${errors.lastName ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}

                  value={values.lastName}
                  onChange={(event) =>
                    updateField("lastName", event.target.value)
                  }
                  placeholder="Last name"
                />
                {errors.lastName && <FieldError message={errors.lastName} />}
              </Field>
              <Field label="City">
                <DropDown
                  option={cities}
                  selected={city}
                  setSelected={(value) => {
                    setCity(value);
                    updateField("city", value);
                  }}
                  className={`flex items-center justify-between text-left ${inputBase} ${errors.city ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}
                />
                {errors.city && <FieldError message={errors.city} />}
              </Field>
              <Field label="Region">
                <DropDown
                  option={regionOptions}
                  selected={region}
                  setSelected={(value) => {
                    setRegion(value);
                    updateField("region", value);
                  }}
                  className={`flex items-center justify-between text-left ${inputBase} ${errors.region ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}
                />
                {errors.region && <FieldError message={errors.region} />}
              </Field>
            </div>
            <Field label="Phone Number">
              <input
                className={`${inputBase} ${errors.phone ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`}
                type="tel"

                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="+212 676767919"
              />
              {errors.phone && <FieldError message={errors.phone} />}
            </Field>
            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="flex w-full justify-between">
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
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-(--text-primary)">{label}</span>
      {children}
    </label>
  );
}

function FieldError({ message }: { message: string }) {
  return <span className="text-xs text-red-600">{message}</span>;
}
