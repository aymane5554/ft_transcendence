"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function Results({search, displayMedicaments})
{   
    const router = useRouter();
    const searchParams = useSearchParams();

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

    return (
        <>
            <div className="flex justify-between py-5 px-1 pr-22">
                <h1 className="text-5xl">Results for {search}</h1>
            </div>
            <div className="p-4 flex content-center gap-2 text-gray-500 py-5">
                <svg className="w-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
                    <circle cx="12" cy="10" r="2.5"/>
                </svg>
                <div className="text-xl ">
                    in Downton Medical District
                </div>
            </div>
            <div className="p-3 flex flex-row">
                <div className="flex w-100 p-8 gap-5 flex-col space-between bg-gray-100 rounded-xl">
                    <h2 className="text-2xl font-bold pb-5">Filters</h2>
                    <hr />
                    <h2 className="py-4 text-mist-500">SORT BY</h2>
                    <div className="space-y-3 pb-5">
                        <div className="flex items-center gap-4">
                            <input
                                className="size-5"
                                type="radio"
                                id="price_asc"
                                name="Sort"
                                value="Price ascending"
                                onChange={(e)=> handleFilter("Sort", "Price asc", e.target.checked)}
                            />
                            <label className="text-xl" htmlFor="price_asc">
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
                            <label className="text-xl" htmlFor="price_des">
                                Price descending
                            </label>
                        </div>

                        <div className="flex items-center gap-4">
                            <input
                                className="size-5"
                                type="radio"
                                id="dist_asc"
                                name="Sort"
                                value="Distance ascending"
                                onChange={(e)=> handleFilter("Sort", "Dist asc", e.target.checked)}
                            />
                            <label className="text-xl" htmlFor="dist_asc">
                                Distance ascending
                            </label>
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                className="size-5"
                                type="radio"
                                id="dist_des"
                                name="Sort"
                                value="Distance descending"
                                onChange={(e)=> handleFilter("Sort", "Dist des", e.target.checked)}
                            />
                            <label className="text-xl" htmlFor="dist_des">
                                Distance descending
                            </label>
                        </div>
                    </div>
                    <hr />

                    <h2 className="text-mist-500 py-4">AVAILABILITY</h2>
                    <div className="space-y-3 pb-5">
                        <div className="flex items-center gap-4">
                            <input className="size-5"  type="checkbox" id="stock" name="stock" value=" In Stock Now<" />
                            <label className="text-xl" htmlFor="stock"> In Stock Now</label><br />
                        </div>
                        <div className="flex items-center gap-4">
                            <input className="size-5"  type="checkbox" id="delivery" name="delivery" value="Delivery avilable" />
                            <label className="text-xl" htmlFor="delivery">Delivery available</label><br />
                        </div>
                    </div>
                    <hr />
                    <div className="py-4">
                        <div className="flex justify-between">
                            <h2>DISTANCE</h2>
                            <h2>5 Km</h2>
                        </div>
                        <input className="w-full p-5 " type="range" id="volume" name="volume" min="0" max="50"/>
                        
                    </div>
                </div>
                <div className="flex-1 px-20">
                    {
                        displayMedicaments.map((medicament) =>{
                            return (
                            <div key={medicament.id} className="flex gap-5 p-10 mb-6 border border-mist-300 rounded-xl">
                                <img src="/pic.jpg" alt="" className="w-40" />
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <div>
                                            <h3 className="text-3xl"> {medicament.name}</h3>
                                        <div className="flex gap-3 py-3 text-xl pb-4">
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
                                            <h3>Downtown Pharmacy</h3>
                                            <div>.</div>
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
                                                    0.8 km
                                                </div>
                                                
                                            </div>
                                        </div>
                                        </div>
                                        <h1 className="text-green-900 font-bold text-3xl">{medicament.price} Dhs</h1>
                                    </div>
                                    <hr className="text-mist-400 my-4" />
                                    <div className="flex justify-between mt-8" >
                                        <div className="flex flex-row gap-2">
                                            <div className="px-4 py-2 bg-mist-200 text-l rounded-xl">In stock Now</div>
                                            <div className="px-4 py-2 bg-mist-200 text-l rounded-xl">24/7 Open</div>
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