"use client";


import Image from "next/image";
import { useRouter } from "next/navigation";

const medicaments = [
  { id: 1, name: "Paracetamol", price: 25 },
  { id: 2, name: "Ibuprofen", price: 30 },
  { id: 3, name: "Amoxicillin", price: 45 },
  { id: 4, name: "Aspirin", price: 20 },
  { id: 5, name: "Cetirizine", price: 35 },
  { id: 6, name: "Omeprazole", price: 40 },
  { id: 7, name: "Metformin", price: 50 },
  { id: 8, name: "Azithromycin", price: 60 },
];


export default function SearchBar({searchVal, setSearchVal, displayBar, setDisplayBar})
{
    
    const router = useRouter();

    const display_results = (event) =>
    {
        setSearchVal(event.target.value);
    }

    const results = medicaments.filter((medicament) =>
        medicament.name.toLowerCase().includes(searchVal.toLowerCase())
    )

    function triggerSearch(e)
    {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const search = formData.get("search").trim();
        if (!search)
            return;
        router.push(`/products?q=${encodeURIComponent(search)}`);
        setSearchVal("")
        setDisplayBar(false)
    }

    return (
        <>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                className="h-5 w-5 text-black shrink-0"
                >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 1 6.04 6.04a7.5 7.5 0 0 1 10.61 10.61Z"
                />
            </svg>
            <form onSubmit={triggerSearch}>
                <input type="text" name="search" value={searchVal} onChange={display_results} placeholder="Search Pharmacies.." className="w-full px-1 py-2 outline-none"/>
            </form>
            <div className="bg-white absolute left-0 right-0 top-full max-h-64 overflow-y-auto border border-mist-300 shadow-lg">
                {searchVal && results.map((medicament) => {
                    return (
                    <div key={medicament.id} className="flex gap-5 p-3 hover:bg-gray-100 border-b border-mist-300">
                        <img src="/pic.jpg" alt="" className="w-16" />
                        <div>
                            <h3> {medicament.name}</h3>
                            <p className="text-green-600">{medicament.price} Dhs</p>
                        </div>
                    </div>
                    )
                })}
            </div>
        </>
    )
}