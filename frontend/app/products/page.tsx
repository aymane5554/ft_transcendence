
import Pagination from "./components/Pagination";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Results from "./components/Results";
import { inter } from "../fonts";

type SearchParamValue = string | string[] | undefined;
type SearchParams = Record<string, SearchParamValue>;

type ProductResult = {
    id?: string | number;
    pr_id?: string | number;
    in_stock?: boolean;
    products?: {
        pr_id?: string | number;
        name?: string;
        form?: string;
        dosage?: string;
        is_reimbursable?: boolean;
        base_remboursement?: number | string | null;
        verified?: boolean;
        ppm_price?: string | number;
        category?: string;
        manufacturer?: string;
        taux_remboursement?: string | number | null;
        amm_number?: string;
    };
    pharmacies?: {
        ph_id?: string | number;
        name?: string;
        phone?: string;
        city?: string;
        region?: string;
    };
};

type ProductApiResponse = {
    results: ProductResult[];
    totalPages: number;
    medicamentsPerPage?: number;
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
    const page = Number(getFirst(params.page)) || 1;

    if (Number(getFirst(params.page)) !== page || page < 1)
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

    let data: ProductApiResponse = {
        results: [],
        totalPages: 0,
        medicamentsPerPage: 5
    };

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
            data = (await response.json()) as ProductApiResponse;
        }
    } catch {
        data = { results: [], totalPages: 0, medicamentsPerPage: 5 };
    }

    const displayMedicaments = data.results;
    const totalPages = data.totalPages ?? 0;
    const medicamentsPerPage = data.medicamentsPerPage ?? 5;

   

    if (totalPages !== 0 && (page < 1 || page > totalPages)) {
        const redirectParams = new URLSearchParams(params as any);
        redirectParams.set("page", "1");

        redirect(`?${redirectParams.toString()}`);
    }

    return (
        <div className={`${inter.className} mx-auto flex-1 w-full px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16`}>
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
