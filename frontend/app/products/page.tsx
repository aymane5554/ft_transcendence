
import Pagination from "./components/Pagination";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Results from "./components/Results";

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
        city: getFirst(params.city),
        region: getFirst(params.region),
        Sort: getFirst(params.Sort)
    });

    if (params.stock === "true") {
        query.set("in_stock", "true");
    }

    if (params.verified === "true") {
        query.set("verified", "true");
    }


    const selectedRegion = getFirst(params.region);
    if (selectedRegion) {
        query.set("region", selectedRegion);
    }

    let data : any = {results: [], totalPages: 0};

    try {
        
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_SEARCH_API}/products?${query.toString()}`,
            {
                headers: {
                    cookie: cookieStore.toString(),
                },
                cache: 'no-store',
            });
        
        if (response.ok) {
            data = await response.json();
        }
        
    } catch {
        data = { results: [], totalPages: 0 };
    }

    const displayMedicaments = data.results;
    const totalPages = data.totalPages;
    const medicamentsPerPage = data.medicamentsPerPage;

   

    if (totalPages !== 0 && (page < 1 || page > totalPages)) {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");

        redirect(`?${redirectParams.toString()}`);
    }

    return (
        <div className="mx-auto flex-1 w-full px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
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


        </div>
    );
}
