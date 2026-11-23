
import Pagination from "./components/Pagination";
import { redirect } from "next/navigation";
import Results from "./components/Results";
import { inter } from "../fonts";
import { Medicament } from "./types/productPageTypes";
import { set_toast } from "@/utils/toast";

type SearchParamValue = string | string[] | undefined;
type SearchParams = Record<string, SearchParamValue>;


type ProductApiResponse = {
    results: Medicament[];
    totalPages: number;
};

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
    const rawPage = getFirst(params.page);
    const parsedPage = Number(rawPage);
    const isValidPage = Number.isInteger(parsedPage) && parsedPage > 0;
    const page = isValidPage ? parsedPage : 1;

    if (rawPage !== undefined && rawPage !== "" && !isValidPage)
    {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");
        redirect(`?${redirectParams.toString()}`);
    }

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

    let data: ProductApiResponse = {
        results: [],
        totalPages: 0,
    };

    try {
        const response = await fetch(
            `${process.env.SEARCH_INTERNAL_URL}/products?${query.toString()}`,
            {
                cache: 'no-store',
            });

        if (response.ok) {
            data = (await response.json());
        }
        else
        {
            redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}?error=Products%20service%20down`)
        }
    } catch {
        data = { results: [], totalPages: 0};
        redirect(`${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}?error=Products%20service%20down`)
    }

    const displayMedicaments = data.results;
    const totalPages = data.totalPages ?? 0;
   
    if (totalPages !== 0 && (page < 1 || page > totalPages)) {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");

        redirect(`?${redirectParams.toString()}`);
    }

    return (
        <div className={`${inter.className} mx-auto flex-1 w-full px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16`}>
      
            <Results
                search={search}
                displayMedicaments={displayMedicaments}
            />

            <Pagination
                totalPages={totalPages}
                currentPage={page}
                searchParams={params}
            />
        </div>
    );
}
