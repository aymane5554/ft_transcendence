
import Pagination from "./products/Pagination";
import { redirect } from "next/navigation";
import Results from "./products/Results";

const medicamentsPerPage = 5;

export default async function Products({ searchParams }) {
    const params = await searchParams;

    const search = params.q || "";
    const page = Number(params.page) || 1;

    const query = new URLSearchParams({
        curr_page: String(page),
        search: search,
        Sort: params.Sort || ""
    });

    if (params.stock === "true") {
        query.set("in_stock", "true");
    }

    if (params.verified === "true") {
        query.set("verified", "true");
    }


    let data = { results: [], totalPages: 0 };

    try {
        
        const response = await fetch(
            `http://localhost:3003/products?${query.toString()}`,
            {credentials: "include"}
        );
        
        if (response.ok) {
            data = await response.json();
        }
    } catch {
        data = { results: [], totalPages: 0 };
    }

    const displayMedicaments = data.results;
    const totalPages = data.totalPages;


    if (totalPages !== 0 && (page < 1 || page > totalPages)) {
        redirect(`?q=${encodeURIComponent(search)}&page=1`);
    }

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
            {totalPages === 0 && (
                <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
                    No medicaments found for "{search}"
                </div>
            )}

            {totalPages > 0 && (
                <>
                    <Results
                        search={search}
                        displayMedicaments={displayMedicaments}
                    />

                    <Pagination
                        medicamentsPerPage={medicamentsPerPage}
                        totalPages={totalPages}
                        currentPage={page}
                        searchParams={params}
                    />
                </>
            )}
        </div>
    );
}

