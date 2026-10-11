"use client"

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DropDown from "../Signup/Dropdown";
import { moroccoRegions } from "../Signup/Regions";

type FiltersProps ={
    isLogged?: boolean ;
}

export default function FiltersMobile({isLogged} : FiltersProps)
{
    const [showFilterMobile, setShowFilterMobile] = useState(false);
  
    const filterRef = useRef<HTMLDivElement | null>(null);

    const searchParams = useSearchParams();

   const router = useRouter(); 

  const region = searchParams.get("region") ?? "";

  const selectedRegion = moroccoRegions.has(region) ? region : "";

  const cities = moroccoRegions.get(selectedRegion) ?? [];
  const city = searchParams.get("city") ?? "";
  const selectedCity = cities?.includes(city) ? city : "";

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

  function setSelectedRegion(nextRegion: string) {
    if (nextRegion !== "" && !moroccoRegions.has(nextRegion)) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("region", nextRegion);
    params.delete("city");
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }

  function setSelectedCity(nextCity: string) {
    if (!cities || (region !== "" && !moroccoRegions.has(region)) || region === "global") {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("region", region);
    params.set("city", nextCity);
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }

    const sortOptions = [
        { label: "Price ascending", value: "Price asc", icon: "arrow_upward" },
        { label: "Price descending", value: "Price desc", icon: "arrow_downward" },
    ];

    const locationOptions = [
        {
            label: "Global Search", value: "global", icon: "Globe",
        },
        {
            label: "Region Search", value: "region", icon: "Landscape",
        },
        {
            label: "City Search", value: "city", icon: "Location_city",
        }
    ]

    function handleSortSelection(value: string) {
        handleFilter("Sort", value, true);
        setShowFilterMobile(false);
    }

    function handleAvailabilityToggle(name: string) {
        const isActive = searchParams.get(name) === "true";
        handleToggle(name, !isActive);
    }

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

    return(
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
            {
                isLogged &&
                locationOptions.map((location) => (
                        <button
                            key={location.value}
                            type="button"
                            onClick={() => {
                                const params = new URLSearchParams(searchParams.toString());
                                if (searchParams.get("location") === location.value) {
                                params.delete("location");
                                } else {
                                params.set("location", location.value);
                                }
                                params.set("page", "1");
                                router.push(`?${params.toString()}`);
                            }}
                            className={`whitespace-nowrap rounded-full px-5 py-2 text-base font-medium shadow-sm ring-1 inline-flex gap-2 items-center ${searchParams.get("location") === location.value ? "bg-green-900 text-white ring-green-900" : "bg-mist-200 text-gray-700 ring-mist-300"}`}
                            >
                            <span className="material-symbols-outlined">{location.icon}</span>
                            {location.label}
                            </button>
                    )    
                )
            }
          </div>

          {showFilterMobile && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-visible rounded-2xl border border-mist-300 bg-white shadow-xl">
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
              <div className="border-t border-mist-200 bg-mist-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
                Select Region
              </div>
              <div className="px-4 py-3">
                <DropDown
                  option={Array.from(moroccoRegions.keys())}
                  selected={selectedRegion}
                  setSelected={setSelectedRegion}
                />
              </div>
              {selectedRegion !== "" && selectedRegion !== "global" && (
                <>
                  <div className="border-t border-mist-200 bg-mist-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Select City
                  </div>
                  <div className="px-4 py-3 pb-4">
                    <DropDown
                      option={cities}
                      selected={selectedCity}
                      setSelected={setSelectedCity}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
    )

}