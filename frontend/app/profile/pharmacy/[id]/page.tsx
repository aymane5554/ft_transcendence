"use client";

import Link from "next/link";
import { redirect, useParams } from "next/navigation";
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
  ExternalLink,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Route,
} from "lucide-react";
import { set_toast } from "@/utils/toast";
import { useRouter } from "next/navigation";

type Pharmacy = {
  name: string;
  latitude: number | string | null;
  longitude: number | string | null;
  phone: string;
  city: string | null;
  region: string | null;
  created_at: string | null;
  users: { first_name: string; last_name: string; user_id: string } | null;
};

export default function PublicPharmacyProfile() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!params.id) return;

    async function fetchPharmacy() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy/${encodeURIComponent(params.id)}`,
          { credentials: "include" },
        );
        if (!response.ok) throw new Error("Pharmacy not found");
        setPharmacy(await response.json());
      } catch {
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
      set_toast("ts passed", 1);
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
    <main className="min-h-screen bg-(--background) text-(--text-(--tertiary))">
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 lg:pt-14">
        <section className="border-b border-(--borders) pb-10">
          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <div>
              <div className="mb-5 h-1 w-14 bg-(--secondary)" />
              <h1 className="text-4xl font-semibold tracking-tight text-(--tertiary) sm:text-5xl">
                {pharmacy.name}
              </h1>
              <p className="mt-4 flex items-center gap-2 text-base text-(--text-secondary)">
                <MapPin size={18} className="text-(--primary)" />
                {address}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-(--tertiary) px-5 text-sm font-semibold text-white transition-colors hover:bg-(--secondary)"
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
                <Card className="h-full w-full rounded-none p-0" >
                  <Map
                    className="h-full w-full"
                    center={[longitude, latitude]}
                    zoom={15}
                    theme="light"
                    maxBounds={[[longitude - 0.10, latitude - 0.10],[longitude + 0.10, latitude + 0.1]]}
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
          href="/pharmacy"
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-(--primary) hover:underline"
        >
          <ArrowLeft size={16} /> Back to directory
        </Link>
      </div>
    </main>
  );
}
