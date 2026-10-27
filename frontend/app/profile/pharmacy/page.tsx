"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import PhPopUp, { type PharmacyFormValues } from "@/components/PhPopUp";
import {
  CalendarDays,
  Clock3,
  FileText,
  LayoutDashboard,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  UserRound,
} from "lucide-react";
import { set_toast } from "@/utils/toast";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import ListProducts from "@/components/ListProducts";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
} from "@/components/ui/map";
import Avatar from "@/components/avatar";
import PharmacySkeleton from "@/components/PharmacySkeleton";

export type PharmacyApiResponse = {
  ph_id: string;
  name: string;
  latitude: number | string | null;
  longitude: number | string | null;
  phone: string;
  city: string | null;
  region: string | null;
  created_at: string | null;
  ph_avatar_id: string | null;
  users: {
    first_name: string;
    last_name: string;
  } | null;
};

export type PharmacyProfile = {
  ph_id: string;
  name: string;
  latitude: number;
  longitude: number;
  phone: string;
  city: string;
  region: string;
  createdAt: string;
  phAvatarId: string;
  ownerFirstName: string;
  ownerLastName: string;
};

export type PharmacyUpdatePayload = {
  name: string;
  phone_number: string;
  city: string;
  region: string;
  latitude: number;
  longitude: number;
};

export type TodayWorkingHours = {
  morning_open: string | null;
  morning_close: string | null;
  evening_open: string | null;
  evening_close: string | null;
};

export type TodayWorkingHoursResponse = {
  todayshedule?: TodayWorkingHours;
  guard?: {
    guard_date: string;
    type: string;
  } | null;
};

export function mapPharmacyResponse(
  pharmacy: PharmacyApiResponse,
): PharmacyProfile {
  return {
    ph_id: pharmacy.ph_id,
    name: pharmacy.name,
    latitude: Number(pharmacy.latitude),
    longitude: Number(pharmacy.longitude),
    phone: pharmacy.phone,
    city: pharmacy.city ?? "",
    region: pharmacy.region ?? "",
    createdAt: pharmacy.created_at ?? "",
    phAvatarId: pharmacy.ph_avatar_id ?? "",
    ownerFirstName: pharmacy.users?.first_name ?? "",
    ownerLastName: pharmacy.users?.last_name ?? "",
  };
}

export function toPharmacyUpdatePayload(
  values: PharmacyFormValues,
): PharmacyUpdatePayload {
  return {
    name: values.name.trim(),
    phone_number: values.phone.trim(),
    city: values.city.trim(),
    region: values.region.trim(),
    latitude: Number(values.latitude),
    longitude: Number(values.longitude),
  };
}

export default function PharmacyPage() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [profile, setProfile] = useState<PharmacyProfile | null>(null);
  const [pharmacyState, setPharmacyState] = useState(false);
  const [todayWorkingHours, setTodayWorkingHours] =
    useState<TodayWorkingHoursResponse | null>(null);
  useEffect(() => {
    async function fetchPharmacy() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy`,
          { credentials: "include" },
        );
        const data = await res.json();
        if (!res.ok) {
          set_toast(data.message, 0);
          setPharmacyState(true);
          return;
        }
        const pharmacy = mapPharmacyResponse(data);
        setProfile(pharmacy);

        const hoursRes = await fetch(
          `${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies_standard_hours/today_working_hours/${pharmacy.ph_id}`,
          { credentials: "include" },
        );
        const hoursData: TodayWorkingHoursResponse = await hoursRes.json();

        if (!hoursRes.ok) {
          throw new Error("Unable to load opening hours.");
        }

        setTodayWorkingHours(hoursData);
      } catch (error) {
        console.log(error);
      }
    }
    fetchPharmacy();
  }, []);
  if (pharmacyState) redirect("/");
  if (!profile) {
    return <PharmacySkeleton />;
  }

  const ownerName = `${profile.ownerFirstName} ${profile.ownerLastName}`.trim();
  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Unknown";

  const handleSaveProfile = async (values: PharmacyFormValues) => {
    const updatePayload = toPharmacyUpdatePayload(values);
    const updateProfile = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: updatePayload.name,
              phone: updatePayload.phone_number,
              city: updatePayload.city,
              region: updatePayload.region,
              longitude: updatePayload.longitude,
              latitude: updatePayload.latitude,
            }),
          },
        );
        const data = await res.json();
        if (!res.ok) {
          set_toast(data.message, 0);
          return false;
        }
        return true;
      } catch (err) {
        console.log(err);
        return false;
      }
    };
    const success = await updateProfile();
    if (!success) {
      setIsEditOpen(false);
      return;
    }
    setProfile((currentProfile) =>
      currentProfile
        ? {
            ...currentProfile,
            name: updatePayload.name,
            phone: updatePayload.phone_number,
            city: updatePayload.city,
            region: updatePayload.region,
            latitude: updatePayload.latitude,
            longitude: updatePayload.longitude,
          }
        : currentProfile,
    );
    setIsEditOpen(false);
  };
  return (
    <section className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-12 pt-6 sm:px-8 lg:mt-8 lg:gap-0 lg:px-16 lg:pb-16 lg:pt-0">
        <div className="custom-border flex w-full flex-col items-center justify-between gap-6 p-4 sm:flex-row sm:p-6">
          <div className="flex flex-1 flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <Avatar
              alt={profile.name}
              avatarId={profile.phAvatarId}
              onUploaded={(phAvatarId) =>
                setProfile((currentProfile) =>
                  currentProfile
                    ? { ...currentProfile, phAvatarId }
                    : currentProfile,
                )
              }
              endpoint="/upload-pharmacy-picture"
            />
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <h1 className="text-2xl font-semibold sm:text-3xl">
                {profile.name}
              </h1>
              <p className="text-sm text-(--text-caption)">
                Member since {memberSince}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <button
                  className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-900 px-5 text-sm font-medium text-white hover:bg-emerald-800"
                  onClick={() => setIsEditOpen(true)}
                  type="button"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
                <Link
                  className="flex h-10 items-center justify-center gap-2 rounded-lg border border-(--primary) px-5 text-sm font-medium text-(--primary)"
                  href="/dashboard"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
              </div>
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
                value={profile.phone}
              />
              <InfoRow
                icon={<UserRound size={18} />}
                label="Profile Owner"
                value={ownerName}
              />
              <InfoRow
                icon={<MapPin size={18} />}
                label="City"
                value={profile.city}
              />
              <InfoRow
                icon={<Navigation size={18} />}
                label="Region"
                value={profile.region}
              />
              <InfoRow
                icon={<MapPin size={18} />}
                label="Coordinates"
                value={`${profile.latitude}, ${profile.longitude}`}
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
            <div className="mt-5 h-64 overflow-hidden rounded-lg border border-(--borders) sm:h-80">
              <Card className="h-full w-full rounded-none p-0">
                <Map
                  className="h-full w-full"
                  center={[profile.longitude, profile.latitude]}
                  zoom={15}
                  theme="light"
                  maxBounds={[
                    [profile.longitude - 0.1, profile.latitude - 0.1],
                    [profile.longitude + 0.1, profile.latitude + 0.1],
                  ]}
                >
                  <MapControls />
                  <MapMarker
                    longitude={profile.longitude}
                    latitude={profile.latitude}
                  >
                    <MarkerContent />
                  </MapMarker>
                </Map>
              </Card>
            </div>
            <p className="mt-3 text-sm text-(--text-caption)">
              {profile.city}, {profile.region}
            </p>
          </div>
        </div>

        <div className="custom-border mt-8 flex w-full flex-col gap-5 p-4 sm:p-6">
          <SectionHeader icon={<Clock3 size={20} />} title="Opening Hours" />
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {todayWorkingHours?.todayshedule ? (
              <>
                <OpeningHoursRow
                  day="Morning"
                  hours={formatHours(
                    todayWorkingHours.todayshedule.morning_open,
                    todayWorkingHours.todayshedule.morning_close,
                  )}
                />
                <OpeningHoursRow
                  day="Evening"
                  hours={formatHours(
                    todayWorkingHours.todayshedule.evening_open,
                    todayWorkingHours.todayshedule.evening_close,
                  )}
                />
              </>
            ) : todayWorkingHours?.guard ? (
              <p className="text-sm text-(--text-caption)">Guard duty today</p>
            ) : (
              <p className="text-sm text-(--text-caption)">
                Opening hours are not available for today.
              </p>
            )}
          </div>
        </div>

        <ListProducts pharmacyId={profile.ph_id} />
      </div>

      <PhPopUp
        key={
          isEditOpen
            ? `${profile.name}-${profile.phone}-${profile.city}-${profile.region}-${profile.latitude}-${profile.longitude}`
            : "closed"
        }
        open={isEditOpen}
        initialValues={{
          name: profile.name,
          phone: profile.phone,
          city: profile.city,
          region: profile.region,
          latitude: String(profile.latitude),
          longitude: String(profile.longitude),
          ownerFirstName: profile.ownerFirstName,
          ownerLastName: profile.ownerLastName,
        }}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveProfile}
      />
    </section>
  );
}

function SectionHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-(--primary)">
      {icon}
      <h2 className="text-xl font-semibold text-(--text-(--tertiary)) sm:text-2xl">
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

function OpeningHoursRow({ day, hours }: { day: string; hours: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-(--borders) px-4 py-3">
      <span className="text-(--text-caption)">{day}</span>
      <span className="font-medium text-(--text-primary)">{hours}</span>
    </div>
  );
}

function formatHours(open: string | null, close: string | null) {
  if (!open || !close) return "Closed";
  return `${open} - ${close}`;
}
