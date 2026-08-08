"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import {
  Pencil,
  FileText,
  Mail,
  Phone,
  Bookmark,
  Clock,
  ClipboardPlus,
  Search,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import PopUp, { type ProfileFormValues } from "./components/PopUp";

const initialProfile = {
  name: "David Henderson",
  email: "david.h@modernwell.com",
  phone: "+1 (555) 012-3456",
};

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return { firstName: "", lastName: "" };
  }

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function combineName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

export default function ProfilePage() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [profile, setProfile] = useState(initialProfile);

  const handleSaveProfile = (nextProfile: ProfileFormValues) => {
    setProfile({
      ...profile,
      name: combineName(nextProfile.firstName, nextProfile.lastName),
      email: nextProfile.email,
      phone: nextProfile.phone,
    });
    setIsEditOpen(false);
  };

  return (
    <section className="flex flex-col min-h-screen lg:h-screen">
      <div className="w-full h-15 custom-bottom-border shrink-0"></div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-16 py-6 lg:py-0 lg:mt-8 flex flex-col gap-8 lg:gap-0 overflow-y-auto lg:overflow-hidden">
        <div className="w-full lg:h-[20%] custom-border p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 flex-1 text-center sm:text-left">
            <Image
              src="/pfp.jpg"
              alt={profile.name}
              width={120}
              height={120}
              loading="eager"
              className="rounded-lg object-cover shrink-0 w-24 h-24 sm:w-30 sm:h-30"
            />
            <div className="flex flex-col gap-2 items-center sm:items-start">
              <h1 className="text-2xl sm:text-3xl font-semibold">
                {profile.name}
              </h1>
              <p className="text-sm text-(--text-caption)">
                Member since June 2022 • Gold Status
              </p>
              <button
                className="flex items-center justify-center gap-2 bg-(--primary) text-(--background) h-10 px-5 rounded-lg text-sm font-medium cursor-pointer"
                onClick={() => setIsEditOpen(true)}
                type="button"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            </div>
          </div>

          <div className="flex items-center gap-8 sm:pl-8 sm:border-l border-(--borders) w-full sm:w-auto justify-around sm:justify-start sm:h-full">
            <Stat value="12" label="Saved Pharmacies" />
            <Stat value="04" label="Active Prescriptions" />
          </div>
        </div>
        <div className="w-full lg:h-[40%] lg:mt-8 flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-[30%] lg:h-full custom-border p-4 sm:p-6 flex flex-col gap-5">
            <SectionHeader
              icon={<FileText size={20} />}
              title="My Information"
            />
            <div className="flex flex-col gap-5 lg:overflow-y-auto">
              <InfoRow
                icon={<Mail size={18} />}
                label="Email Address"
                value={profile.email}
              />
              <InfoRow
                icon={<Phone size={18} />}
                label="Phone Number"
                value={profile.phone}
              />
            </div>
          </div>

          <div className="w-full lg:w-[70%] lg:h-full custom-border p-4 sm:p-6 flex flex-col gap-6 lg:gap-10">
            <div className="flex items-center justify-between">
              <SectionHeader
                icon={<Bookmark size={20} />}
                title="Saved Pharmacies"
              />
              <button className="text-sm font-medium text-(--primary)">
                View All
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:overflow-y-auto">
              <PharmacyCard
                status="Open Now"
                isOpen
                name="Zenith Central Apothecary"
                distance="0.4 miles away • 120 Main St."
              />
              <PharmacyCard
                status="Closed"
                isOpen={false}
                name="Hillside Health Services"
                distance="1.2 miles away • 45 Medical Pkwy."
              />
            </div>
          </div>
        </div>
        <div className="w-full lg:h-[30%] lg:mt-8 flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-[70%] lg:h-full custom-border p-4 sm:p-6 flex flex-col gap-3">
            <SectionHeader icon={<Clock size={20} />} title="Recent Activity" />
            <div className="flex-1 flex flex-col lg:overflow-y-auto">
              <ActivityItem
                icon={<ClipboardPlus size={18} />}
                title="Prescription Refill Requested"
                subtitle="Lisinopril 10mg • Zenith Apothecary"
                time="2h ago"
              />
              <hr className="text-(--borders)" />
              <ActivityItem
                icon={<Search size={18} />}
                title='Searched for "24h Pharmacy"'
                subtitle="Springfield Area • 3 results found"
                time="Yesterday"
              />
            </div>
            <button className="text-sm font-medium text-(--primary) text-center">
              Load More Activity
            </button>
          </div>

          <div className="w-full lg:w-[30%] lg:h-full custom-border p-4 sm:p-6 flex flex-col">
            <h2 className="text-xl font-semibold mb-2">Preferences</h2>
            <PreferenceLink
              icon={<Settings size={18} />}
              label="Account Settings"
            />
            <PreferenceLink
              icon={<ShieldCheck size={18} />}
              label="Privacy & Security"
            />
            <button className="flex items-center gap-3 text-red-600 py-3 text-sm font-medium">
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {isEditOpen && (
        <PopUp
          open={isEditOpen}
          initialValues={{
            ...splitName(profile.name),
            email: profile.email,
            phone: profile.phone,
          }}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProfile}
        />
      )}
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold text-(--primary)">{value}</p>
      <p className="text-sm text-(--text-caption) leading-tight">{label}</p>
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-(--primary)">
      {icon}
      <h2 className="text-xl sm:text-2xl font-semibold text-(--text-primary)">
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
      <div className="text-(--text-caption) mt-1">{icon}</div>
      <div>
        <p className="text-sm text-(--text-caption)">{label}</p>
        <p className="text-sm font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  );
}

function PharmacyCard({
  status,
  isOpen,
  name,
  distance,
}: {
  status: string;
  isOpen: boolean;
  name: string;
  distance: string;
}) {
  return (
    <div className="custom-border rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span
          className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
            isOpen ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-green-600" : "bg-gray-500"}`}
          />
          {status}
        </span>
        <Bookmark size={18} className="text-(--primary)" fill="currentColor" />
      </div>
      <div>
        <p className="font-semibold text-sm">{name}</p>
        <p className="text-xs text-(--text-caption)">{distance}</p>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 bg-(--secondary) text-sm rounded-lg h-9">
          View Map
        </button>
        <button className="w-9 h-9 shrink-0 bg-(--secondary) rounded-lg flex items-center justify-center">
          <Phone size={16} />
        </button>
      </div>
    </div>
  );
}

function ActivityItem({
  icon,
  title,
  subtitle,
  time,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  time: string;
}) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="w-10 h-10 rounded-lg bg-(--secondary) flex items-center justify-center shrink-0 text-(--primary)">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <p className="text-xs text-(--text-caption) truncate">{subtitle}</p>
      </div>
      <p className="text-xs text-(--text-caption) shrink-0">{time}</p>
    </div>
  );
}

function PreferenceLink({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <button className="flex items-center justify-between py-3 text-sm">
      <span className="flex items-center gap-3">
        {icon}
        {label}
      </span>
      <ChevronRight size={16} className="text-(--text-caption)" />
    </button>
  );
}
