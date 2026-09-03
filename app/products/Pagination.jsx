"use client";
import Link from "next/link";


export default function Pagination({searchParams, medicamentsPerPage, totalMedicaments, currentPage})
{
    const pageNumbers = [];

    for(let i = 1; i<= Math.ceil(totalMedicaments / medicamentsPerPage); i++)
    {
        pageNumbers.push(i);
    }
    

    return (
        <nav>
            <ul className="flex gap-2 justify-center mt-15">
                {pageNumbers.map((number) => {
                    const params = new URLSearchParams(searchParams);

                    params.set("page", number.toString());
                    return(
                    <li key={number}>
                        <Link
                            href={`?${params.toString()}`}
                            className={`px-4 py-2 rounded ${
                                currentPage === number
                                    ? "bg-green-900 text-white"
                                    : "bg-gray-200"
                            }`}
                        >
                            {number}
                        </Link>
                    </li>)
                })}
            </ul>
        </nav>
    );
}