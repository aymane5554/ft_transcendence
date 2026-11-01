
"use client"

import { useRouter, useSearchParams } from "next/navigation";
import DropDown from "@/components/Dropdown";
import { moroccoRegions } from "./ProductRegions";
import { inter, poppins } from "../../fonts";

export default function FiltersDesktop()
{

    const searchParams = useSearchParams();
    const router = useRouter();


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

  const region = searchParams.get("region") ?? "";

  const selectedRegion = moroccoRegions.has(region) ? region : "";

  const cities = moroccoRegions.get(selectedRegion) ?? []
  const city = searchParams.get("city") ?? "";
  const selectedCity = cities?.includes(city) ? city : "";

  function setSelectedRegion(region: string) {
    if (region !== "" && !moroccoRegions.has(region)) {
        return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("region", region);
    params.delete("city");
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }


  function setSelectedCity(city: string)
  {
    
    if (!cities || ( region !== "" && !moroccoRegions.has(region) ) || region === "global")
      return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("region", region);
    params.set("city", city);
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

    return (
        <div className={`${inter.className} hidden max-w-sm shrink-0 rounded-2xl border border-mist-200 bg-gray-100 p-4 shadow-sm md:flex md:flex-col md:gap-5 md:p-5 lg:w-80 lg:p-6`}>
          <h2 className={`${poppins.className} text-2xl font-bold`}>Filters</h2>
          <hr />
          <h2 className={`${poppins.className} text-sm font-semibold uppercase tracking-wide text-gray-500`}>Sort by</h2>
          <div className="space-y-3 pb-2">
            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="radio"
                id="price_asc"
                name="Sort"
                value="Price asc"
                checked={searchParams.get("Sort") === "Price asc"}
                onChange={() => handleFilter("Sort", "Price asc", true)}
              />
              <label className={`${inter.className} text-base sm:text-lg`} htmlFor="price_asc">
                Price ascending
              </label>
            </div>

            <div className="flex items-center gap-4">
              <input
                className="size-5"
                type="radio"
                id="price_des"
                name="Sort"
                value="Price desc"
                checked={searchParams.get("Sort") === "Price desc"}
                onChange={() => handleFilter("Sort", "Price desc", true)}
              />
              <label className={`${inter.className} text-base sm:text-lg`} htmlFor="price_des">
                Price descending
              </label>
            </div>
                      </div>
          <hr />

          <h2 className={`${poppins.className} text-sm font-semibold uppercase tracking-wide text-gray-500`}>Availability</h2>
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
              <label className={`${inter.className} text-base sm:text-lg`} htmlFor="stock">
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
              <label className={`${inter.className} text-base sm:text-lg`} htmlFor="verified">
                Verified
              </label>
              <br />
            </div>
          </div>
          <hr />

        <div className="">
          <>
            <div className={`${poppins.className} text-sm font-semibold uppercase text-gray-500 pb-3`}>
              Region
            </div>
            <div className="bg-white  rounded-xl ">
              <DropDown  option={Array.from(moroccoRegions.keys())} selected={selectedRegion} setSelected={setSelectedRegion}/>
            </div>
          </>
          {
            (selectedRegion !== "" && selectedRegion !=="global" ) &&
            <>
              <div className={`${poppins.className} text-sm font-semibold uppercase text-gray-500 pb-3 pt-3`}>
                City
              </div>
              <div className="bg-white  rounded-xl ">
                <DropDown option={cities} selected={selectedCity} setSelected={setSelectedCity} />
              </div>
            </>

          }
        </div>
        </div>
    )
}