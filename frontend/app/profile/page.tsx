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
  Navigation,
  ChevronRight,
} from "lucide-react";
import PopUp, { type ProfileFormValues } from "../../components/PopUp";
import ProfileSetting from "../../components/profileSetting";
import ProfileSkeleton from "../../components/ProfileSkeleton";
import { set_toast } from "../../components/toast";
import { redirect } from "next/navigation";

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

interface User extends ProfileFormValues {
  createdAt?: string;
  enableTwoFactor: boolean;
}

export default function ProfilePage() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [profile, setProfile] = useState<User | null>(null);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user`,
          { credentials: "include" },
        );
        const user = await res.json();
        if (!res.ok) {
          set_toast(user.message, 0);
          throw new Error("Failed to fetch the user");
        }
        setProfile((currentProfile) => ({
          ...currentProfile,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          phone: user.phone,
          createdAt: user.created_at,
          enableTwoFactor: Boolean(user.enable_2fa),
          city: user.city,
          region: user.region,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    fetchUser();
  }, []);
  const handleSaveProfile = (nextProfile: ProfileFormValues) => {
    const saveProfile = async () => {
      try {
        const updated = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              first_name: nextProfile.firstName,
              last_name: nextProfile.lastName,
              phone: nextProfile.phone,
              city: nextProfile.city,
              region: nextProfile.region,
            }),
          },
        );
        //need to add a toast for errors
        if (!updated.ok) {
          throw new Error("failed to fetch the api");
        }
      } catch (error) {
        console.log(error);
        return;
      }
    };
    saveProfile();
    setProfile({
      ...profile,
      firstName: nextProfile.firstName,
      lastName: nextProfile.lastName,
      email: nextProfile.email,
      phone: nextProfile.phone,
      enableTwoFactor: profile?.enableTwoFactor ?? false,
      city: nextProfile.city,
      region: nextProfile.region,
    });
    setIsEditOpen(false);
  };

  async function handleLogout() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/logout`,
        { credentials: "include" },
      );
      const data = await res.json();
      if (!res.ok) {
        set_toast(data.error ?? data.message ?? "cant logout", 0);
        return;
      }
      set_toast(data.message ?? "login out ...", 1);
    } catch {
      console.log("error while trying to logout");
    }
    redirect("/login");
  }

  async function handleChangePassword(currpassword: string, password: string) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user/change_password`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            curr_password: currpassword,
            new_password: password,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        set_toast(data.message ?? data.error ?? "Password update failed.", 0);
        return false;
      }
      set_toast(data.message ?? "Password changed successfully.", 1);
      return true;
    } catch {
      set_toast("Unable to connect to the server.", 0);
      return false;
    }
  }
  if (!profile) {
    return <ProfileSkeleton />;
  }
  return (
    <section className="flex flex-col min-h-screen lg:h-screen">
      <div className="w-full h-15 custom-bottom-border shrink-0"></div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-16 py-6 lg:py-0 lg:mt-8 flex flex-col gap-8 lg:gap-0 overflow-y-auto lg:overflow-hidden">
        <div className="w-full lg:h-[20%] custom-border p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 flex-1 text-center sm:text-left">
            <Image
              src="/pfp.jpg"
              alt={combineName(profile.firstName, profile.lastName)}
              width={120}
              height={120}
              loading="eager"
              className="rounded-lg object-cover shrink-0 w-24 h-24 sm:w-30 sm:h-30"
            />
            <div className="flex flex-col gap-2 items-center sm:items-start">
              <h1 className="text-2xl sm:text-3xl font-semibold">
                {combineName(profile.firstName, profile.lastName)}
              </h1>
              <p className="text-sm text-(--text-caption)">
                {formatMemberSince(profile.createdAt as string)}
              </p>
              <button
                className="flex items-center justify-center gap-2 bg-(--secondary) text-(--background) h-10 px-5 rounded-lg text-sm font-medium cursor-pointer"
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
              <InfoRow
                icon={<Navigation size={18} />}
                label="City"
                value={profile.city}
              />
              <InfoRow
                icon={<Navigation size={18} />}
                label="region"
                value={profile.region}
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
            <button
              className="flex items-center gap-3 text-red-600 py-3 text-sm font-medium cursor-pointer"
              onClick={handleLogout}
            >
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
            firstName: profile?.firstName,
            lastName: profile?.lastName,
            email: profile.email,
            phone: profile.phone,
            city: profile.city,
            region: profile.region,
          }}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProfile}
        />
      )}
      <ProfileSetting
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onEditProfile={() => setIsEditOpen(true)}
        initialTwoFactorEnabled={profile.enableTwoFactor}
        onChangePassword={handleChangePassword}
      />
    </section>
  );
}

function SectionHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-(--primary)">
      {icon}
      <h2 className="text-xl sm:text-2xl font-semibold text-(--text-(--tertiary))">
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
