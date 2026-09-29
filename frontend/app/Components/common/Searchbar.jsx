"use client";


import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";


export default function SearchBar({results, setResults, searchVal, setSearchVal, displayBar, setDisplayBar})
{
    
    const router = useRouter();
    
    const display_results = (event) =>
    {
        setSearchVal(event.target.value);
    }

    console.log(results);
    useEffect(() => {
        if (!searchVal.trim()) {
            setResults([]);
            return;
        }
        const timer = setTimeout(async() => {
            try{
                const response = await fetch(`http://localhost:3003/search?q=${encodeURIComponent(searchVal)}`);
                const data = await response.json()

                setResults(data);

            }
            catch(error)
            {
                setResults([]);
            }
        }, 500)
        return () => clearTimeout(timer);
    }, [searchVal])

    function triggerSearch(e)
    {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const search = formData.get("search").trim();
        if (!search)
            return;
        router.push(`/products?q=${encodeURIComponent(search)}`);
        setSearchVal("")
        setResults([])
        setDisplayBar(false)
    }

    return (
        <>
            <span className="material-symbols-outlined">search</span>
            <form onSubmit={triggerSearch}>
                <input type="text" name="search" value={searchVal} onChange={display_results} placeholder="Search Medicaments.." className="w-full px-1 py-2 outline-none"/>
            </form>
            <div className="bg-white absolute left-0 right-0 top-full max-h-64 overflow-y-auto border border-mist-300 shadow-lg">
                {results.length > 0 && results.map((medicament) => {
                    return (
                    <div key={medicament.pr_id} className="flex gap-5 p-3 hover:bg-gray-100 border-b border-mist-300">
                        <img src="/pic.jpg" alt="" className="w-16" />
                        <div>
                            <h3> {medicament.name}</h3>
                            <p className="text-green-600">{medicament.ppm_price} Dhs</p>
                        </div>
                    </div>
                    )
                })}
            </div>
        </>
    )
}