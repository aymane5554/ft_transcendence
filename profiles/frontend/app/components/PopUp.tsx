"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Calendar, Camera, Mail, MapPin, Phone, Save, X } from "lucide-react";

export type ProfileFormValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

type PopUpProps = {
  open: boolean;
  initialValues: ProfileFormValues;
  onClose: () => void;
  onSave: (values: ProfileFormValues) => void;
};

const inputBase =
  "w-full rounded-xl border border-[var(--borders)] bg-white px-4 py-3 text-sm text-(--text-primary) outline-none transition focus:border-(--primary) focus:ring-2 focus:ring-emerald-100";

export default function PopUp({
  open,
  initialValues,
  onClose,
  onSave,
}: PopUpProps) {
  const [values, setValues] = useState(initialValues);

  useEffect(() => {
    if (open) {
      setValues(initialValues);
    }
  }, [open, initialValues]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(values);
  };

  const updateField = (field: keyof ProfileFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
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
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-(--borders) bg-(--background)">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-(--borders) bg-(--background) px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-(--text-caption)">
              Profile Settings
            </p>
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

        <div className="grid gap-6 px-6 py-6 lg:grid-cols-[1.1fr_0.9fr]">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Field icon={<Camera size={16} />} label="Profile Name">
              <input
                className={inputBase}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Your name"
              />
            </Field>
            <Field icon={<Mail size={16} />} label="Email Address">
              <input
                className={inputBase}
                type="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="name@example.com"
              />
            </Field>
            <Field icon={<Phone size={16} />} label="Phone Number">
              <input
                className={inputBase}
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </Field>
            <Field icon={<MapPin size={16} />} label="Primary Address">
              <textarea
                className={`${inputBase} min-h-28 resize-none`}
                value={values.address}
                onChange={(event) => updateField("address", event.target.value)}
                placeholder="Street, city, state"
              />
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

          <div className="rounded-2xl border border-(--borders) bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--text-caption)">
              Preview
            </p>
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--secondary) text-2xl font-semibold text-(--tertiary)">
                  {values.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div>
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {values.name}
                  </p>
                  <p className="text-sm text-(--text-caption)">
                    {values.email}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl bg-(--background) p-4">
                <PreviewItem label="Phone" value={values.phone} />
                <PreviewItem label="Address" value={values.address} />
                <PreviewItem label="Status" value={status} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center gap-2 text-sm font-medium text-(--text-primary)">
        <span className="text-(--primary)">{icon}</span>
        {label}
      </span>
      {children}
    </label>
  );
}

function PreviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-(--text-caption)">{label}</span>
      <span className="max-w-[65%] text-right text-sm font-medium text-(--text-primary)">
        {value}
      </span>
    </div>
  );
}
