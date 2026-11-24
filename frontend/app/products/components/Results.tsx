"use client"

import {type Medicament} from "../types/productPageTypes"
import MedicamentCard from "./MedicamentCard";
import FiltersDesktop from "./FiltersDesktop";
import FiltersMobile from "./FiltersMobile";
import { useState, useEffect } from "react"
import ProductDetails from "./ProductDetails";
import { inter, poppins } from "../../fonts";

type ResultsProps = {
  search: string;
  displayMedicaments: Medicament[];
};

export default function Results({
  search,
  displayMedicaments,
}: ResultsProps) {

  const [current, setCurrent] = useState<Medicament | null>(null)
  const [logged, setLogged] = useState(false)

  useEffect(() =>{
    async function verify_token() {
      try
      {
        const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-token`, { credentials: 'include' })
        if (response.ok)
          setLogged(true)
        else
          setLogged(false)
      }
      catch
      {
        setLogged(false)
      }
    }
    verify_token()
  })

  return (
    <div className={inter.className}>
      <div className="hidden md:flex min-w-0 justify-between">
        <h1 className={`${poppins.className} min-w-0 max-w-full text-2xl font-bold sm:text-3xl lg:text-4xl break-words`}>
            {search.length > 0 ? <>Results for {search}</> : <>All results</>}
        </h1>
    </div>
      <div className="p-3 flex flex-col gap-4 md:flex-row md:items-start">
        <FiltersDesktop />

        <FiltersMobile />

        <div className="flex-1 min-w-0 md:pl-4 lg:pl-10">
          {displayMedicaments.length === 0 ? (
            <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
              No medicaments found 
            </div>
          ) : (
            displayMedicaments.map((medicament) => (
              <MedicamentCard logged={logged} key={medicament.id} medicament={medicament} current={current} setCurrent={setCurrent}/>
            ))
          )}
          {
            current &&
            <ProductDetails medicament={current} setCurrent={setCurrent}/>
          }
          <hr className="text-mist-300 mt-10" />
        </div>
        
      </div>
      
    </div>
  );
}