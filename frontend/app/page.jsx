
import Pagination from "./products/Pagination";
import { redirect } from "next/navigation";
import Results from "./products/Results";
import { prisma } from '@/lib/prisma.js';




export default async function Products({ searchParams }) {



    const params = await searchParams;
    const search = params.q || "";


    const stock = params.stock === true;

    const page = Number(params.page) || 1;
    const medicamentsPerPage = 3;
    const start = (page - 1) * medicamentsPerPage;

    const where = {
        name: { contains: search, mode: "insensitive"},
    }

    const totalMedicaments = await prisma.products.count({where})

    const totalPages = Math.ceil(totalMedicaments/ medicamentsPerPage);
    
        if (totalMedicaments > 0 && (page < 1 || page > totalPages)) {
        redirect(`?q=${encodeURIComponent(search)}&page=1`);
    }
    const displayMedicaments = await prisma.products.findMany({
        where,
        skip: (page - 1) * medicamentsPerPage,
        take: medicamentsPerPage,
        orderBy: {pr_id: "asc"},
    });

    console.log(displayMedicaments)
    const serializableMedicaments = displayMedicaments.map((medicament) => ({
    ...medicament,
    ppm_price: medicament.ppm_price?.toNumber(),
    base_remboursement: medicament.base_remboursement?.toNumber(),
}));

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
            {totalMedicaments === 0 && (
                <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
                    No medicaments found for "{search}"
                </div>
            )}

            {totalMedicaments > 0 && (
                <>
                    <Results search={search} displayMedicaments={serializableMedicaments}/>

                    <Pagination
                        medicamentsPerPage={medicamentsPerPage}
                        totalMedicaments={totalMedicaments}
                        currentPage={page}
                        searchParams={params}
                    />
                </>
            )}
        </div>
    );
}