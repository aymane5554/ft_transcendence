"use client"

import {type Medicament} from "./types/productPageTypes"
import MedicamentCard from "./MedicamentCard";
import FiltersDesktop from "./FiltersDesktop";
import FiltersMobile from "./FiltersMobile";
import { useState } from "react"
import ProductDetails from "./ProductDetails";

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

  const [current, setCurrent] = useState<Medicament | null>(null)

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
        <FiltersDesktop isLogged={isLogged}/>

        <FiltersMobile isLogged={isLogged}/>

        <div className="flex-1 min-w-0 md:pl-4 lg:pl-10">
          {locationEmpty ? (
            <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
              No medicaments found in your area enable global search
            </div>
          ) : (
            displayMedicaments.map((medicament) => (
              <MedicamentCard key={medicament.id} medicament={medicament} current={current} setCurrent={setCurrent}/>
            ))
          )}
          {
            current &&
            <ProductDetails medicament={current} setCurrent={setCurrent}/>
          }
          <hr className="text-mist-300 mt-10" />
        </div>
        
      </div>
      
    </>
  );
}