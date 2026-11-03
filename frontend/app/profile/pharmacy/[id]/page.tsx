"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
} from "@/components/ui/map";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  ExternalLink,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Route,
  ShieldCheck,
} from "lucide-react";
import { set_toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import ListProducts from "@/components/ListProducts";
import { TodayWorkingHoursResponse } from "../page";

type Pharmacy = {
  name: string;
  latitude: number | string | null;
  longitude: number | string | null;
  phone: string;
  city: string | null;
  region: string | null;
  created_at: string | null;
  ph_avatar_id: string | null;
  users: { first_name: string; last_name: string; user_id: string } | null;
};

export default function PublicPharmacyProfile() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [todayWorkingHours, setTodayWorkingHours] =
    useState<TodayWorkingHoursResponse | null>(null);

  useEffect(() => {
    if (!params.id) return;

    async function fetchPharmacy() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy/${encodeURIComponent(params.id)}`,
          { credentials: "include" },
        );
        if (!res.ok) {
          throw new Error("failed to fetch");
        }

        const hoursRes = await fetch(
          `${process.env.NEXT_PUBLIC_DASHBOARD_API}/pharmacies_standard_hours/today_working_hours/${params.id}`,
          { credentials: "include" },
        );

        const hoursData: TodayWorkingHoursResponse = await hoursRes.json();

        if (!hoursRes.ok) {
          throw new Error("Unable to load opening hours.");
        }

        setTodayWorkingHours(hoursData);

        setPharmacy(await res.json());
      } catch (err) {
        console.log(err);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPharmacy();
  }, [params.id]);

  async function HandleConversation() {
    try {
      if (!pharmacy?.users) return;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_CHAT_BACKEND}/conversation`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ph_id: pharmacy?.users.user_id }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        set_toast(data.message ?? data.error ?? data.detail, 0);
        return;
      }
      router.push(`/chat?conversation=${encodeURIComponent(data.conv_id)}`);
    } catch (err) {
      console.log(err);
    }
  }
  if (isLoading) return <LoadingState />;
  if (hasError || !pharmacy) return <NotFoundState />;

  const latitude = Number(pharmacy.latitude);
  const longitude = Number(pharmacy.longitude);
  const hasLocation = Number.isFinite(latitude) && Number.isFinite(longitude);
  const city = pharmacy.city?.trim() || "Location unavailable";
  const region = pharmacy.region?.trim();
  const address = region ? `${city}, ${region}` : city;
  const owner = [pharmacy.users?.first_name, pharmacy.users?.last_name]
    .filter(Boolean)
    .join(" ");
  const listedSince = pharmacy.created_at
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
      }).format(new Date(pharmacy.created_at))
    : "Recently listed";

  const mapUrl = hasLocation
    ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <main className="flex-1 bg-(--background) text-(--text-(--tertiary))">
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 lg:pt-14">
        <section className="border-b border-(--borders) pb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-(--borders) bg-white sm:h-28 sm:w-28">
                <Image
                  src={
                    pharmacy.ph_avatar_id
                      ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${pharmacy.ph_avatar_id}`
                      : "/avatar.jpg"
                  }
                  alt={`${pharmacy.name} profile picture`}
                  fill
                  sizes="(max-width: 640px) 96px, 112px"
                  unoptimized={Boolean(pharmacy.ph_avatar_id)}
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="wrap-break-word text-3xl font-semibold tracking-tight text-(--tertiary) sm:text-5xl">
                  {pharmacy.name}
                </h1>
                <p className="mt-3 flex items-start gap-2 text-sm text-(--text-secondary) sm:mt-4 sm:text-base">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0 text-(--primary)"
                  />
                  <span className="wrap-break-word">{address}</span>
                </p>
              </div>
            </div>
            <div className="flex w-full sm:w-auto">
              <button
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-(--tertiary) px-5 text-sm font-semibold text-white transition-colors hover:bg-(--secondary) sm:w-auto"
                onClick={HandleConversation}
              >
                <MessageCircle size={17} />
                Contact Pharmacy
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-8 pt-10 lg:grid-cols-[1fr_1.15fr]">
          <section className="custom-border bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3 border-b border-(--borders) pb-5">
              <HeartPulse size={21} className="text-(--primary)" />
              <h2 className="text-xl font-semibold text-(--tertiary)">
                Pharmacy details
              </h2>
            </div>
            <div className="divide-y divide-(--borders)">
              <Detail
                icon={<Phone size={18} />}
                label="Phone number"
                value={pharmacy.phone}
              />
              <Detail
                icon={<MapPin size={18} />}
                label="Address"
                value={address}
              />
              <Detail
                icon={<CalendarDays size={18} />}
                label="Listed since"
                value={listedSince}
              />
              {owner && (
                <Detail
                  icon={<HeartPulse size={18} />}
                  label="Managed by"
                  value={owner}
                />
              )}
            </div>
            <p className="mt-7 text-sm leading-6 text-(--text-caption)">
              Contact the pharmacy directly for opening hours, availability, and
              services.
            </p>
          </section>

          <section className="custom-border overflow-hidden bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Route size={21} className="text-(--primary)" />
                <h2 className="text-xl font-semibold text-(--tertiary)">
                  Location
                </h2>
              </div>
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--primary) hover:underline"
              >
                Directions <ExternalLink size={15} />
              </a>
            </div>
            <div className="mt-6 h-64 overflow-hidden rounded-lg border border-(--borders) sm:h-80">
              {hasLocation ? (
                <Card className="h-full w-full rounded-none p-0">
                  <Map
                    className="h-full w-full"
                    center={[longitude, latitude]}
                    zoom={15}
                    theme="light"
                    maxBounds={[
                      [longitude - 0.1, latitude - 0.1],
                      [longitude + 0.1, latitude + 0.1],
                    ]}
                  >
                    <MapControls />
                    <MapMarker longitude={longitude} latitude={latitude}>
                      <MarkerContent />
                    </MapMarker>
                  </Map>
                </Card>
              ) : (
                <div className="flex h-72 items-center justify-center px-8 text-center text-sm text-(--text-caption) sm:h-80">
                  Map coordinates are not available for this pharmacy.
                </div>
              )}
            </div>
            <p className="mt-3 text-sm text-(--text-caption)">{address}</p>
            {hasLocation && (
              <p className="mt-1 text-xs text-(--text-caption)">
                Coordinates: {latitude}, {longitude}
              </p>
            )}
          </section>
        </div>

        <TodayHoursPanel hours={todayWorkingHours} />
        <ListProducts pharmacyId={params.id} />
      </div>
    </main>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 py-5 first:pb-5 last:pb-0">
      <div className="mt-0.5 text-(--text-caption)">{icon}</div>
      <div>
        <p className="text-sm text-(--text-caption)">{label}</p>
        <p className="mt-1 text-sm font-medium text-(--text-(--tertiary))">
          {value}
        </p>
      </div>
    </div>
  );
}

function TodayHoursPanel({
  hours,
}: {
  hours: TodayWorkingHoursResponse | null;
}) {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Africa/Casablanca",
  }).format(new Date());
  const schedule = hours?.todayshedule;
  const guard = hours?.guard;

  return (
    <section className="custom-border mt-8 bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-(--borders) pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-(--primary)">
            <Clock3 size={20} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-(--tertiary)">
              Today&apos;s availability
            </h2>
            <p className="mt-1 text-sm text-(--text-caption)">{today}</p>
          </div>
        </div>
        {schedule && (
          <span className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-(--primary)">
            Hours published
          </span>
        )}
      </div>

      <div className="pt-5">
        {schedule ? (
          <>
            <p className="mb-4 text-sm text-(--text-secondary)">
              Visit during one of today&apos;s service windows.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <HourWindow
                label="Morning"
                open={schedule.morning_open}
                close={schedule.morning_close}
              />
              <HourWindow
                label="Evening"
                open={schedule.evening_open}
                close={schedule.evening_close}
              />
            </div>
          </>
        ) : guard ? (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-(--primary)">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="font-semibold text-(--tertiary)">
                Guard duty scheduled today
              </p>
              <p className="mt-1 text-sm leading-5 text-(--text-caption)">
                {formatGuardType(guard.type)}. Contact the pharmacy before
                visiting to confirm the arrangement.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-(--text-caption)">
              <Clock3 size={20} />
            </div>
            <div>
              <p className="font-semibold text-(--tertiary)">
                Hours not available
              </p>
              <p className="mt-1 text-sm leading-5 text-(--text-caption)">
                Contact the pharmacy for the latest opening information.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function HourWindow({
  label,
  open,
  close,
}: {
  label: string;
  open: string | null;
  close: string | null;
}) {
  const hasHours = Boolean(open && close);

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-(--borders) bg-slate-50 px-4 py-3.5">
      <span className="text-sm font-medium text-(--text-secondary)">
        {label}
      </span>
      <span className="text-sm font-semibold text-(--tertiary)">
        {hasHours ? `${open} - ${close}` : "Closed"}
      </span>
    </div>
  );
}

function formatGuardType(type: string) {
  switch (type) {
    case "JOUR":
      return "Daytime guard service";
    case "NUIT":
      return "Night guard service";
    case "HEURES":
      return "Special hours service";
    default:
      return "Special service scheduled";
  }
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-(--background) px-5 pb-16 pt-10 sm:px-8 lg:pt-14">
      <div className="mx-auto w-full max-w-6xl">
        <div className="custom-border h-32 animate-pulse bg-white" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
          <div className="custom-border h-80 animate-pulse bg-white" />
          <div className="custom-border h-80 animate-pulse bg-white" />
        </div>
      </div>
    </main>
  );
}

function NotFoundState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-(--background) px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-900 text-white">
          <HeartPulse size={26} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-(--text-(--tertiary))">
          Pharmacy not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-(--text-caption)">
          This profile may have been removed or the link may be out of date.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-(--primary) hover:underline"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    </main>
  );
}
