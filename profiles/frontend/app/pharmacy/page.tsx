"use client";

import { useState, type ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  FileText,
  LogOut,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  Settings,
  UserRound,
} from "lucide-react";

const pharmacyProfile = {
  name: "Green Cross Pharmacy",
  latitude: 33.5731,
  longitude: -7.5898,
  phone: "+212 522 00 00 00",
  city: "Casablanca",
  region: "Casablanca-Settat",
  created_at: "2022-06-15T00:00:00.000Z",
  users: {
    first_name: "David",
    last_name: "Henderson",
  },
};

export default function PharmacyPage() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const ownerName = `${pharmacyProfile.users.first_name} ${pharmacyProfile.users.last_name}`;
  const memberSince = new Date(pharmacyProfile.created_at).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" },
  );

  return (
    <section className="flex min-h-screen flex-col">
      <div className="custom-bottom-border h-15 w-full shrink-0" />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-12 pt-6 sm:px-8 lg:mt-8 lg:gap-0 lg:px-16 lg:pb-16 lg:pt-0">
        <div className="custom-border flex w-full flex-col items-center justify-between gap-6 p-4 sm:flex-row sm:p-6">
          <div className="flex flex-1 flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-(--secondary) text-(--primary) sm:h-30 sm:w-30">
              <Building2 size={56} strokeWidth={1.5} />
            </div>
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <h1 className="text-2xl font-semibold sm:text-3xl">
                {pharmacyProfile.name}
              </h1>
              <p className="text-sm text-(--text-caption)">
                Member since {memberSince} • Pharmacy Profile
              </p>
              <button
                className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-(--primary) px-5 text-sm font-medium text-(--background)"
                onClick={() => setIsEditOpen(true)}
                type="button"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        <div className="grid w-full gap-8 lg:mt-8 lg:grid-cols-[3fr_2fr]">
          <div className="custom-border flex w-full flex-col gap-5 p-4 sm:p-6">
            <SectionHeader
              icon={<FileText size={20} />}
              title="My Information"
            />
            <div className="flex flex-col gap-5 lg:overflow-y-auto">
              <InfoRow
                icon={<Phone size={18} />}
                label="Phone Number"
                value={pharmacyProfile.phone}
              />
              <InfoRow
                icon={<UserRound size={18} />}
                label="Profile Owner"
                value={ownerName}
              />
              <InfoRow
                icon={<MapPin size={18} />}
                label="City"
                value={pharmacyProfile.city}
              />
              <InfoRow
                icon={<Navigation size={18} />}
                label="Region"
                value={pharmacyProfile.region}
              />
              <InfoRow
                icon={<MapPin size={18} />}
                label="Coordinates"
                value={`${pharmacyProfile.latitude}, ${pharmacyProfile.longitude}`}
              />
              <InfoRow
                icon={<CalendarDays size={18} />}
                label="Created At"
                value={memberSince}
              />
            </div>
          </div>

          <div className="custom-border flex w-full flex-col overflow-hidden p-4 sm:p-6">
            <SectionHeader
              icon={<MapPin size={20} />}
              title="Pharmacy Location"
            />
            <div className="mt-5 overflow-hidden rounded-lg border border-(--borders)">
              <iframe
                title={`Map showing ${pharmacyProfile.name}`}
                src={`https://www.google.com/maps?q=${pharmacyProfile.latitude},${pharmacyProfile.longitude}&z=15&output=embed`}
                className="h-72 w-full border-0 sm:h-80"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-3 text-sm text-(--text-caption)">
              {pharmacyProfile.city}, {pharmacyProfile.region}
            </p>
          </div>

          <div className="custom-border flex w-full flex-col p-4 sm:p-6 lg:row-span-2">
            <h2 className="mb-2 text-xl font-semibold">Preferences</h2>
            <PreferenceLink
              icon={<Settings size={18} />}
              label="Account Settings"
              onClick={() => setIsEditOpen(true)}
            />
            <button
              className="flex cursor-pointer items-center gap-3 py-3 text-sm font-medium text-red-600"
              type="button"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold">Edit Profile</h2>
            <p className="mt-2 text-sm text-(--text-caption)">
              Pharmacy profile editing will be available soon.
            </p>
            <button
              className="mt-6 h-10 rounded-lg bg-(--primary) px-5 text-sm font-medium text-white"
              onClick={() => setIsEditOpen(false)}
              type="button"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function SectionHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-(--primary)">
      {icon}
      <h2 className="text-xl font-semibold text-(--text-primary) sm:text-2xl">
        {title}
      </h2>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-1 text-(--text-caption)">{icon}</div>
      <div>
        <p className="text-sm text-(--text-caption)">{label}</p>
        <p className="wrap-break-word text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function PreferenceLink({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm"
    >
      <span className="flex items-center gap-3">
        {icon}
        {label}
      </span>
      <span className="text-(--text-caption)">›</span>
    </button>
  );
}
