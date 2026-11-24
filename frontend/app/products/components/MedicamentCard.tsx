import { useEffect, useState } from "react";
import { type Medicament } from "../types/productPageTypes";
import { getSubscriptionState, subscribe, unsubscribe } from "@/lib/notif";
import Link from "next/link";
import { inter, poppins } from "../../fonts";

type MedicamentCardProps = {
  logged: boolean;
  medicament: Medicament;
  current: Medicament | null;
  setCurrent: React.Dispatch<React.SetStateAction<Medicament | null>>;
};

const base_notify_style =
  "flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium sm:text-base disabled:opacity-60";

const unsubscribed_style = `${base_notify_style} border-red-200 bg-red-50 text-red-600 hover:border-red-300 hover:bg-red-100 hover:text-red-700`;

const subscribed_style = `${base_notify_style} border-green-200 bg-green-50 text-green-600 hover:border-green-300 hover:bg-green-100 hover:text-green-700`;

export default function MedicamentCard({
  logged,
  medicament,
  current,
  setCurrent,
}: MedicamentCardProps) {
  const [subState, setSubState] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {

      if (!logged)
        return
    const getSubState = async function () {
      try {
        if (!medicament.id) return;
        const data = await getSubscriptionState(String(medicament.id));
        setSubState(Boolean(data.watching));
      } catch {}
    };
    getSubState();
  }, [medicament.id, logged]);

  async function HandleSubscription() {
    if (!medicament.id || loading) return;
    setLoading(true);
    try {
      const data = subState
        ? await unsubscribe(String(medicament.id))
        : await subscribe(String(medicament.id));
      setSubState(Boolean(data.watching));
    } catch {
    } finally {
      setLoading(false);
    }
  }

  const lat = Number(medicament.pharmacies?.latitude);
  const lng = Number(medicament.pharmacies?.longitude);
  const hasCoords =
    medicament.pharmacies?.latitude != null &&
    medicament.pharmacies?.longitude != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className={`${inter.className} mb-3 flex max-w-full min-w-0 flex-col gap-4 overflow-hidden rounded-xl border border-mist-300 bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:gap-5 lg:p-6`}>
      <img
        src="/pic.jpg"
        alt=""
        className="h-40 w-full rounded-lg object-cover sm:h-44 lg:h-40 lg:w-40 lg:flex-none"
      />

      <div className="min-w-0 flex-1">
        <div>
          <div>
            <div className="flex min-w-0 items-center gap-2">
              <h3 className={`${poppins.className} min-w-0 break-words text-xl font-semibold sm:text-2xl lg:text-3xl`}>
                {medicament.products?.name}
              </h3>
              {medicament.products?.verified && (
                <span className="material-symbols-outlined shrink-0 text-base text-green-600 sm:text-lg">
                  verified
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2 pb-3 pt-3 text-base sm:text-lg xl:flex-row xl:items-center xl:gap-6">
              <Link href={"/profile/pharmacy/" + medicament.pharmacies.ph_id} prefetch={false} className="flex min-w-0 items-center gap-2 ">
                <span className="material-symbols-outlined shrink-0 text-xl text-gray-700  sm:text-2xl">
                  local_pharmacy
                </span>
                <div className="min-w-0 break-words text-sm sm:text-base">
                  {medicament.pharmacies?.name}
                </div>
              </Link>

              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="material-symbols-outlined shrink-0 text-xl text-green-600 sm:text-2xl">
                  location_on
                </span>
                <div className="min-w-0 break-words text-sm sm:text-base">
                  {medicament.pharmacies?.city}
                </div>

                {hasCoords && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-1 flex items-center gap-1 rounded-lg border border-mist-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:border-green-700 hover:text-green-800 sm:text-sm"
                  >
                    <span className="material-symbols-outlined text-base sm:text-lg">
                      directions
                    </span>
                    Directions
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="pt-1 flex justify-end">
          <h2 className={`${poppins.className} text-xl font-bold text-green-900 sm:text-2xl`}>
            {medicament.products?.ppm_price} Dhs
          </h2>
        </div>

        <hr className="my-4 border-mist-300" />

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {!medicament.in_stock ? (
              <div className="rounded-xl bg-red-700 px-3 py-2 text-sm font-medium text-white sm:text-base">
                No stock
              </div>
            ) : Number(medicament.quantity) < 10 ? (
              <div className="rounded-xl bg-red-200 px-3 py-2 text-sm font-medium text-red-900 sm:text-base">
                Low stock
              </div>
            ) : (
              <div className="rounded-xl bg-mist-200 px-3 py-2 text-sm font-medium text-gray-700 sm:text-base">
                In stock
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-mist-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:border-green-700 hover:text-green-800 sm:text-base"
              onClick={() => {
                if (current?.id === medicament.id) return;
                setCurrent(medicament);
              }}
            >
              <span className="material-symbols-outlined text-base sm:text-lg">
                visibility
              </span>
              View details
            </button>
            {
              logged &&
                <button
                  type="button"
                  disabled={loading}
                  aria-pressed={subState}
                  className={subState ? subscribed_style : unsubscribed_style}
                  onClick={HandleSubscription}
                >
                <span className="material-symbols-outlined text-base sm:text-lg">
                  {subState ? "notifications_active" : "notification_add"}
                </span>
                  {subState ? "You'll be notified" : "Notify me"}
              </button>
            }
            
          </div>
        </div>
      </div>
    </div>
  );
}