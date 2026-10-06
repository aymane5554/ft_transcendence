"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {type Medicament} from "./types/productPageTypes"
import MedicamentCard from "./MedicamentCard";

type ResultsProps = {
  search: string;
  displayMedicaments: Medicament[];
  isLogged?: boolean;
  locationEmpty?: boolean;
  region?: string;
};

export default function Results({
  search,
  displayMedicaments,
  isLogged,
  locationEmpty,
  region,
}: ResultsProps) {
  const sortOptions = [
    { label: "Price ascending", value: "Price asc", icon: "arrow_upward" },
    { label: "Price descending", value: "Price desc", icon: "arrow_downward" },
  ];

  const [showFilterMobile, setShowFilterMobile] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showFilterMobile) {
      return;
    }

    const handleClickOutsideFilter = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilterMobile(false);
      }
    };

    document.addEventListener("click", handleClickOutsideFilter);

    return () => {
      document.removeEventListener("click", handleClickOutsideFilter);
    };
  }, [showFilterMobile]);

  function handleFilter(name: string, value: string, checked: boolean) {
    const params = new URLSearchParams(searchParams.toString());

    if (checked) {
      params.set(name, value);
    } else {
      params.delete(name);
    }

    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }

  function handleToggle(name: string, checked: boolean) {
    const params = new URLSearchParams(searchParams.toString());

    if (checked) {
      params.set(name, "true");
    } else {
      params.delete(name);
    }

    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }

  function handleSortSelection(value: string) {
    handleFilter("Sort", value, true);
    setShowFilterMobile(false);
  }

  function handleAvailabilityToggle(name: string) {
    const isActive = searchParams.get(name) === "true";
    handleToggle(name, !isActive);
  }

  return (
    <>
      <div className="hidden md:flex justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
          {search.length > 0 ? <>Results for {search}</> : <>All results</>}
        </h1>
      </div>

      {isLogged && (
        <div className="hidden md:flex content-center gap-2 px-2 py-4 text-gray-500 sm:px-4">
          <span className="material-symbols-outlined">location_on</span>
          <div className="text-base sm:text-xl">in {region}</div>
        </div>
      )}

      <div className="p-3 flex flex-col gap-4 md:flex-row md:items-start">
        <div className="hidden max-w-sm shrink-0 rounded-2xl border border-mist-200 bg-gray-100 p-4 shadow-sm md:flex md:flex-col md:gap-5 md:p-5 lg:w-80 lg:p-6">
          <h2 className="text-2xl font-bold">Filters</h2>
          <hr />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Sort by</h2>
          <div className="space-y-3 pb-2">
            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="radio"
                id="price_asc"
                name="Sort"
                value="Price ascending"
                onChange={(event) => handleFilter("Sort", "Price asc", event.target.checked)}
              />
              <label className="text-base sm:text-lg" htmlFor="price_asc">
                Price ascending
              </label>
            </div>

            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="radio"
                id="price_des"
                name="Sort"
                value="price descending"
                onChange={(event) => handleFilter("Sort", "Price desc", event.target.checked)}
              />
              <label className="text-base sm:text-lg" htmlFor="price_des">
                Price descending
              </label>
            </div>
          </div>
          <hr />

          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Availability</h2>
          <div className="space-y-3 pb-2">
            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="checkbox"
                id="stock"
                name="stock"
                checked={searchParams.get("stock") === "true"}
                onChange={(event) => handleToggle("stock", event.target.checked)}
              />
              <label className="text-base sm:text-lg" htmlFor="stock">
                In Stock Now
              </label>
              <br />
            </div>
            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="checkbox"
                id="verified"
                name="verified"
                checked={searchParams.get("verified") === "true"}
                onChange={(event) => handleToggle("verified", event.target.checked)}
              />
              <label className="text-base sm:text-lg" htmlFor="stock">
                Verified
              </label>
              <br />
            </div>
          </div>
          <hr />

          {isLogged && (
            <>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Search by</h2>
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  className="size-5"
                  id="global"
                  name="location"
                  onChange={(event) => handleFilter("location", "global", event.target.checked)}
                />
                <label className="text-base sm:text-lg" htmlFor="global">
                  global search
                </label>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  className="size-5"
                  id="region"
                  name="location"
                  onChange={(event) => handleFilter("location", "region", event.target.checked)}
                />
                <label className="text-base sm:text-lg" htmlFor="region">
                  region
                </label>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  className="size-5"
                  id="city"
                  name="location"
                  onChange={(event) => handleFilter("location", "city", event.target.checked)}
                />
                <label className="text-base sm:text-lg" htmlFor="city">
                  city
                </label>
              </div>
            </>
          )}
        </div>

        <div ref={filterRef} className="relative mb-4 overflow-visible md:hidden">
          <div className="flex gap-3 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setShowFilterMobile((prev) => !prev)}
              className="whitespace-nowrap rounded-full bg-mist-200 px-5 py-2 text-base font-medium text-gray-700 shadow-sm ring-1 ring-mist-300 inline-flex gap-2 items-center "
            >
              <span className="material-symbols-outlined">tune</span>
              Filters
            </button>
            <button
              type="button"
              onClick={() => handleAvailabilityToggle("stock")}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-base font-medium shadow-sm ring-1 inline-flex gap-2 items-center ${searchParams.get("stock") === "true" ? "bg-green-900 text-white ring-green-900" : "bg-mist-200 text-gray-700 ring-mist-300"}`}
            >
              <span className="material-symbols-outlined">check</span>
              In stock
            </button>
            <button
              type="button"
              onClick={() => handleAvailabilityToggle("verified")}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-base font-medium shadow-sm ring-1 inline-flex gap-2 items-center ${searchParams.get("verified") === "true" ? "bg-green-900 text-white ring-green-900" : "bg-mist-200 text-gray-700 ring-mist-300"}`}
            >
              <span className="material-symbols-outlined">verified</span>
              Verified
            </button>
            <button
              type="button"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                if (searchParams.get("location") === "global") {
                  params.delete("location");
                } else {
                  params.set("location", "global");
                }
                params.set("page", "1");
                router.push(`?${params.toString()}`);
              }}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-base font-medium shadow-sm ring-1 inline-flex gap-2 items-center ${searchParams.get("location") === "global" ? "bg-green-900 text-white ring-green-900" : "bg-mist-200 text-gray-700 ring-mist-300"}`}
            >
              <span className="material-symbols-outlined">globe</span>
              global search
            </button>
          </div>

          {showFilterMobile && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-mist-300 bg-white shadow-xl">
              <div className="border-b border-mist-200 bg-mist-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
                Sort by
              </div>
              <div className="divide-y divide-mist-200">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSortSelection(option.value)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-base font-medium transition hover:bg-mist-100 ${searchParams.get("Sort") === option.value ? "bg-mist-100 text-green-900" : "text-gray-700"}`}
                  >
                    <span>{option.label}</span>
                    <span className="material-symbols-outlined text-lg text-green-700">{option.icon}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 md:pl-4 lg:pl-10">
          {locationEmpty ? (
            <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
              No medicaments found in your area enable global search
            </div>
          ) : (
            displayMedicaments.map((medicament) => (
              <MedicamentCard key={medicament.id} medicament={medicament}/>
            ))
          )}
          <hr className="text-mist-300 mt-10" />
        </div>
      </div>
    </>
  );
}