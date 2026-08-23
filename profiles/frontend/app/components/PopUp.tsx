"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Save, X } from "lucide-react";

export type ProfileFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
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
                  className={inputBase}
                  value={values.firstName}
                  onChange={(event) =>
                    updateField("firstName", event.target.value)
                  }
                  placeholder="First name"
                />
              </Field>
              <Field label="Last Name">
                <input
                  className={inputBase}
                  value={values.lastName}
                  onChange={(event) =>
                    updateField("lastName", event.target.value)
                  }
                  placeholder="Last name"
                />
              </Field>
            </div>
            <Field label="Email Address">
              <input
                className={inputBase}
                type="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="name@example.com"
              />
            </Field>
            <Field label="Phone Number">
              <input
                className={inputBase}
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="+1 (555) 123-4567"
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
