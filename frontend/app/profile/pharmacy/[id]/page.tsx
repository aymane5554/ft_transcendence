"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  HeartPulse,
  MapPin,
  Phone,
  Route,
} from "lucide-react";

type Pharmacy = {
  name: string;
  latitude: number | string | null;
  longitude: number | string | null;
  phone: string;
  city: string | null;
  region: string | null;
  created_at: string | null;
  users: { first_name: string; last_name: string } | null;
};

export default function PublicPharmacyProfile() {
  const params = useParams<{ id: string }>();
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!params.id) return;

    async function fetchPharmacy() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy/${encodeURIComponent(params.id)}`, { credentials : 'include' }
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
      <header className="custom-bottom-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/pharmacy"
            className="inline-flex items-center gap-2 text-sm font-semibold text-(--text-secondary) transition-colors hover:text-(--primary)"
          >
            <ArrowLeft size={17} />
            All pharmacies
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold text-(--tertiary)">
            <HeartPulse size={19} className="text-(--primary)" />
            CarePoint
          </div>
        </div>
      </header>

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
              <a
                href={`tel:${pharmacy.phone}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-(--secondary) px-5 text-sm font-semibold text-white transition-colors hover:bg-(--tertiary)"
              >
                <Phone size={17} />
                Call pharmacy
              </a>
              <Link
                href="/pharmacy"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-(--primary) px-5 text-sm font-semibold text-(--primary) hover:bg-(--secondary)"
              >
                <ArrowLeft size={16} />
                Directory
              </Link>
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
            <div className="mt-6 overflow-hidden rounded-lg border border-(--borders)">
              {hasLocation ? (
                <iframe
                  title={`Map showing ${pharmacy.name}`}
                  src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
                  className="h-72 w-full border-0 sm:h-80"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex h-72 items-center justify-center px-8 text-center text-sm text-(--text-caption) sm:h-80">
                  Map coordinates are not available for this pharmacy.
                </div>
              )}
            </div>
            <p className="mt-3 text-sm text-(--text-caption)">{address}</p>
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
    <main className="flex min-h-screen items-center justify-center bg-(--background) px-6">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-pulse rounded-xl bg-(--secondary)" />
        <p className="mt-4 text-sm text-(--text-caption)">
          Loading pharmacy profile...
        </p>
      </div>
    </main>
  );
}

function NotFoundState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-(--background) px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-(--secondary) text-(--primary)">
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
