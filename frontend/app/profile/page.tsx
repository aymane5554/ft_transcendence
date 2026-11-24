"use client";

import { useEffect, useState, type ReactNode } from "react";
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
import Avatar from "../../components/avatar";
import { set_toast } from "@/utils/toast";
import { useRouter } from "next/navigation";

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

export interface User extends ProfileFormValues {
  createdAt?: string;
  enableTwoFactor: boolean;
  avatarId?: string | null;
  userRole?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [errState, setErrState] = useState(false);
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
          if (res.status === 401 || res.status === 403) {
            setErrState(true);
          }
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
          avatarId: user.avatar_id,
          city: user.city,
          region: user.region,
          userRole: user.role,
        }));
      } catch {
        set_toast("failed to get profile info", 0);
      }
    };
    fetchUser();
  }, []);

  const handleSaveProfile = async (nextProfile: ProfileFormValues) => {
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
              first_name: nextProfile.firstName.trim(),
              last_name: nextProfile.lastName.trim(),
              phone: nextProfile.phone,
              city: nextProfile.city,
              region: nextProfile.region,
            }),
          },
        );
        const data = await updated.json();
        if (!updated.ok) {
          set_toast(data.message ?? data.error ?? "something went wrong", 0);
          return false;
        }
        return true;
      } catch {
        set_toast("failed to save profile", 0);
        return false;
      }
    };

    const success = await saveProfile();
    if (!success) {
      setIsEditOpen(false);
      return;
    }
    setProfile({
      ...profile,
      firstName: nextProfile.firstName.trim(),
      lastName: nextProfile.lastName.trim(),
      email: nextProfile.email,
      phone: nextProfile.phone,
      enableTwoFactor: profile?.enableTwoFactor ?? false,
      avatarId: profile?.avatarId ?? null,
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
      router.push("/login");
    } catch {
      set_toast("error while trying to logout", 0);
    }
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
        set_toast(data.message ?? "Password update failed.", 0);
        return false;
      }
      set_toast(data.message ?? "Password changed successfully.", 1);
      return true;
    } catch {
      set_toast("Unable to connect to the server.", 0);
      return false;
    }
  }
  useEffect(() => {
    if (errState) {
      router.replace("/login");
    }
  }, [errState, router]);

  if (!profile) {
    return <ProfileSkeleton />;
  }
  return (
    <section className="flex flex-col min-h-screen lg:h-screen">
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-16 py-6 lg:py-0 lg:mt-8 flex flex-col gap-8 lg:gap-0 overflow-y-auto lg:overflow-hidden">
        <div className="w-full lg:h-[20%] custom-border p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 flex-1 text-center sm:text-left">
            <Avatar
              alt={combineName(profile.firstName, profile.lastName)}
              avatarId={profile.avatarId}
              onUploaded={(avatarId) =>
                setProfile((currentProfile) =>
                  currentProfile
                    ? { ...currentProfile, avatarId }
                    : currentProfile,
                )
              }
              endpoint="/upload-profile-picture"
            />
            <div className="flex flex-col gap-2 items-center sm:items-start">
              <h1 className="text-2xl sm:text-3xl font-semibold">
                {combineName(profile.firstName, profile.lastName)}
              </h1>
              <p className="text-sm text-(--text-caption)">
                {formatMemberSince(profile.createdAt as string)}
              </p>
              <button
                className="flex items-center justify-center gap-2 bg-emerald-900 text-white h-10 px-5 rounded-lg text-sm font-medium cursor-pointer hover:bg-emerald-800"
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
        initialRole={profile.userRole}
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onEditProfile={() => setIsEditOpen(true)}
        initialTwoFactorEnabled={profile.enableTwoFactor}
        onChangePassword={handleChangePassword}
        onSignOut={handleLogout}
      />
    </section>
  );
}

function SectionHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h2 className="text-xl sm:text-2xl font-semibold">{title}</h2>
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
