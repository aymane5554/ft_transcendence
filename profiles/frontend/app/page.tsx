"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  Pencil,
  FileText,
  Mail,
  Phone,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";
import PopUp, { type ProfileFormValues } from "./components/PopUp";
import ProfileSetting from "./components/profileSetting";

const initialProfile = {
  name: "David Henderson",
  email: "david.h@modernwell.com",
  phone: "+1 (555) 012-3456",
  createdAt: "",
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

function formatMemberSince(createdAt: string) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Member since";
  }

  return `Member since ${new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date)}`;
}

export default function ProfilePage() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:4000/profile/user");
        if (!res.ok) {
          throw new Error("Failed to fetch the user");
        }
        const user = await res.json();
        setProfile((currentProfile) => ({
          ...currentProfile,
          name: combineName(user.first_name, user.last_name),
          email: user.email,
          phone: user.phone,
          createdAt: user.created_at,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    fetchUser();
  }, []);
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
                {formatMemberSince(profile.createdAt)}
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
        </div>
        <div className="w-full lg:h-[40%] lg:mt-8 flex flex-col gap-8 lg:flex-row">
          <div className="w-full lg:w-[60%] lg:h-full custom-border p-4 sm:p-6 flex flex-col gap-5">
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
          <div className="w-full lg:w-[40%] lg:h-full custom-border p-4 sm:p-6 flex flex-col">
            <h2 className="text-xl font-semibold mb-2">Preferences</h2>
            <PreferenceLink
              icon={<Settings size={18} />}
              label="Account Settings"
              onClick={() => setIsSettingsOpen(true)}
            />
            <button className="flex items-center gap-3 text-red-600 py-3 text-sm font-medium cursor-pointer">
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
      <ProfileSetting
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onEditProfile={() => setIsEditOpen(true)}
      />
    </section>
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
      className="flex w-full items-center justify-between py-3 text-left text-sm cursor-pointer"
    >
      <span className="flex items-center gap-3">
        {icon}
        {label}
      </span>
      <ChevronRight size={16} className="text-(--text-caption)" />
    </button>
  );
}
