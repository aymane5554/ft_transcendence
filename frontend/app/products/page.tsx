
import Pagination from "./Pagination";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Results from "./Results";

const medicamentsPerPage = 5;

type SearchParamValue = string | string[] | undefined;
type SearchParams = Record<string, SearchParamValue>;

type ProductPageProps = {
    searchParams: Promise<SearchParams>;
}

function getFirst(value : SearchParamValue)
{
    if (Array.isArray(value))
        return value[0] ?? "";
    return value ?? ""
}


export default async function Products({ searchParams } : ProductPageProps) {
    const params = await searchParams;

    const search = getFirst(params.q);
    const page = Number(getFirst(params.page)) || 1;

    if (Number(getFirst(params.page)) !== page)
    {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");
        redirect(`?${redirectParams.toString()}`);
    }

    const cookieStore = await cookies();

    const query = new URLSearchParams({
        curr_page: String(page),
        search: search,
        Sort: getFirst(params.Sort)
    });

    if (params.stock === "true") {
        query.set("in_stock", "true");
    }

    if (params.verified === "true") {
        query.set("verified", "true");
    }

    const location = getFirst(params.location);
    if (location === "city" || location === "region" || location === "global") {
        query.set("location", location);
    }

    const selectedRegion = getFirst(params.region);
    if (selectedRegion) {
        query.set("region", selectedRegion);
    }

    let data : any = {islogged: false, results: [], totalPages: 0, locationSearchEmpty: true, region: ""};

    try {
        
        const response = await fetch(
            `http://localhost:3003/products?${query.toString()}`, {
        headers: {
            cookie: cookieStore.toString(),
        },
        cache: 'no-store',
    })
        
        if (response.ok) {
            data = await response.json();
        }
    } catch {
        data = {islogged: false, results: [], totalPages: 0, locationSearchEmpty: true, region: "" };
    }

    const displayMedicaments = data.results;
    const totalPages = data.totalPages;
    const locationEmpty = data.locationSearchEmpty;
    const isLogged = data.islogged;

    if (totalPages !== 0 && (page < 1 || page > totalPages)) {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");

        redirect(`?${redirectParams.toString()}`);
    }

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
            {totalPages === 0 && !locationEmpty ? 
                <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
                    No medicaments found for "{search}"
                </div>
            :
            <>
                <Results
                    region={data.region}
                    search={search}
                    displayMedicaments={displayMedicaments}
                    isLogged={isLogged}
                    locationEmpty={locationEmpty}
                />

                <Pagination
                    medicamentsPerPage={medicamentsPerPage}
                    totalPages={totalPages}
                    currentPage={page}
                    searchParams={params}
                />
            </>

        }

        </div>
    );
}
