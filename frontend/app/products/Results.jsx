"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useEffect } from "react";

export default function Results({search, displayMedicaments, isLogged, locationEmpty, region})
{   
    const sortOptions = [
        { label: "Price ascending", value: "Price asc", icon: "arrow_upward" },
        { label: "Price descending", value: "Price desc", icon: "arrow_downward" },
    ];

    const [showFilterMobile, setSowFilterMobile] = useState(false)
    const router = useRouter();
    const searchParams = useSearchParams();
    const filterRef = useRef(null);

    useEffect(() => {
        if (!showFilterMobile) return;

        function handleClickOutsideFilter(event) {
            if (filterRef.current && !filterRef.current.contains(event.target)) {
                setSowFilterMobile(false);
            }
        }

        document.addEventListener("click", handleClickOutsideFilter);

        return () => {
            document.removeEventListener("click", handleClickOutsideFilter);
        };
    }, [showFilterMobile]);

    function handleFilter(name, value, checked)
    {
        const params = new URLSearchParams(searchParams)

        if(checked)
            params.set(name, value);
        else
            params.delete(name);

        params.set("page", "1");
        router.push(`?${params.toString()}`)
    }

    function handleToggle(name, checked)
    {
        const params = new URLSearchParams(searchParams)

        if (checked)
            params.set(name, "true");
        else
            params.delete(name);

        params.set("page", "1");
        router.push(`?${params.toString()}`)
    }

    function handleSortSelection(value) {
        handleFilter("Sort", value, true);
        setSowFilterMobile(false);
    }

    function handleAvailabilityToggle(name) {
        const isActive = searchParams.get(name) === "true";
        handleToggle(name, !isActive);
    }
    return (
        <>
            <div className="hidden md:flex justify-between">
                <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
                    {
                        search.length > 0 ?
                        <>
                        Results for {search}
                        </>
                        :
                        <>All results</>
                    }
                </h1>
            </div>
            { isLogged && 
            <div className="hidden md:flex content-center gap-2 px-2 py-4 text-gray-500 sm:px-4">
                <span className="material-symbols-outlined">
                    location_on
                </span>
                <div className="text-base sm:text-xl">
                    in {region}
                </div>
            </div>
            }
            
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
                                onChange={(e)=> handleFilter("Sort", "Price asc", e.target.checked)}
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
                                onChange={(e)=> handleFilter("Sort", "Price desc", e.target.checked)}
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
                                onChange={(e) => handleToggle("stock", e.target.checked)}
                            />
                            <label className="text-base sm:text-lg" htmlFor="stock"> In Stock Now</label><br />
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                className="size-5"
                                type="checkbox"
                                id="verified"
                                name="verified"
                                checked={searchParams.get("verified") === "true"}
                                onChange={(e) => handleToggle("verified", e.target.checked)}
                            />
                            <label className="text-base sm:text-lg" htmlFor="stock"> Verified</label><br />
                        </div>
                    </div>
                    <hr />
                    {
                        isLogged && 
                        <>
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Search by</h2>
                            <div className="flex items-center gap-4">
                                <input 
                                    type="radio" 
                                    className="size-5"
                                    id="global"
                                    name="location"
                                    onChange={(e)=> handleFilter("location", "global", e.target.checked)}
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
                                    onChange={(e)=> handleFilter("location", "region", e.target.checked)}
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
                                    onChange={(e)=> handleFilter("location", "city", e.target.checked)}
                                />
                                <label className="text-base sm:text-lg" htmlFor="city">
                                    city
                                </label>
                            </div>
                        </>
                    }
                </div>
                <div ref={filterRef} className="relative mb-4 overflow-visible md:hidden">
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        <button type="button" onClick={() => setSowFilterMobile((prev) => !prev)} className="whitespace-nowrap rounded-full bg-mist-200 px-5 py-2 text-base font-medium text-gray-700 shadow-sm ring-1 ring-mist-300 inline-flex gap-2 items-center ">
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
                            onClick={() => handleAvailabilityToggle("global")}
                            className={`whitespace-nowrap rounded-full px-5 py-2 text-base font-medium shadow-sm ring-1 inline-flex gap-2 items-center ${searchParams.get("global") === "true" ? "bg-green-900 text-white ring-green-900" : "bg-mist-200 text-gray-700 ring-mist-300"}`}
                        >
                            <span className="material-symbols-outlined">globe</span>
                            global search
                        </button>

                    </div>
                    {
                        showFilterMobile && 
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
                    }
                </div>
              
                <div className="flex-1 min-w-0 md:pl-4 lg:pl-10">
                    {
                        locationEmpty ?

                        <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
                            No medicaments found in your area enable global search
                        </div>
                        :
                        displayMedicaments.map((medicament) =>{
                            return (
                            <div key={medicament.id} className="flex flex-col gap-5 rounded-xl border border-mist-300 p-6 lg:flex-row lg:p-10">
                                <img src="/pic.jpg" alt="" className="h-40 w-full rounded-lg object-cover lg:w-40 lg:flex-none" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex gap-2 items-center">
                                                <h3 className="text-3xl">{medicament.products.name}
                                                </h3>
                                                {medicament.products.verified && 
                                                    <span className="material-symbols-outlined text-green-600">verified</span> }
                                            </div>
                                            
                                            <div className="flex flex-col gap-3 py-3 text-xl pb-4 xl:flex-row">
                                                <div className="flex gap-2">
                                                <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-6 h-6"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M3 10.5V21h18V10.5M3 10.5 5.25 3h13.5L21 10.5M3 10.5c0 1.657 1.343 3 3 3s3-1.343 3-3c0 1.657 1.343 3 3 3s3-1.343 3-3c0 1.657 1.343 3 3 3s3-1.343 3-3M9 21v-6h6v6"
                                                    />
                                                </svg>
                                                <h3>{medicament.pharmacies.name}
                                                    
                                                </h3>
                                                </div>

                                                <div className="flex gap-2">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="currentColor"
                                                    className="w-6 h-6  text-green-600"
                                                >
                                                    <path d="M13.5 4.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM10.9 7.2c.2-.7.9-1.2 1.6-1.2.4 0 .8.1 1.1.4l3.7 2.8c.5.4.6 1.1.2 1.6-.4.5-1.1.6-1.6.2l-2.4-1.8-.7 3.2 2.7 2.2c.3.2.5.5.5.9l.5 4.9c.1.7-.4 1.3-1.1 1.4-.7.1-1.3-.4-1.4-1.1l-.4-4.3-1.8-1.5-1.3 5.5c-.2.7-.9 1.1-1.5.9-.7-.2-1.1-.9-.9-1.5l1.8-7.6.5-2.4-2.1 1.7-1.3 2.5c-.3.6-1 .8-1.6.5-.6-.3-.8-1-.5-1.6l1.5-2.9c.1-.2.2-.3.4-.5l4.1-3.3Z"/>
                                                </svg>
                                                <div>
                                                    {medicament.pharmacies.city}
                                                </div>
                                                </div>
                                            </div>
                                        </div>
                                        <h1 className="text-green-900 font-bold text-2xl lg:pt-1">{medicament.products.ppm_price} Dhs</h1>
                                    </div>
                                    <hr className="text-mist-400 my-4" />
                                    <div className="flex flex-col gap-4 mt-8 sm:flex-row sm:items-center sm:justify-between" >
                                        <div className="flex flex-row gap-2">
                                            {
                                                medicament.quantiy < 10 ?
                                                <div className="px-4 py-2 bg-red-200 text-l rounded-xl">Low stock</div>
                                                :
                                                medicament.in_stock ?
                                                <div className="px-4 py-2 bg-mist-200 text-l rounded-xl">In stock</div>
                                                :
                                                <div className="px-4 py-2 bg-red-700 text-white text-l rounded-xl">No stock</div>
                                            }
                                        </div>
                                        <button className="bg-green-900 text-xl text-white px-8 py-2 rounded-xl cursor-pointer ">Reserve</button>
                                    </div>
                                </div>
                            </div>)
                        })
                    }
                    <hr  className="text-mist-300 mt-10"/>
                    
                </div>
            </div>
    </>
    );
}