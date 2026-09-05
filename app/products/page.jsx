import Pagination from "./Pagination";
import { redirect } from "next/navigation";
import Results from "./Results";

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


export default async function Products({ searchParams }) {

    const params = await searchParams;
    const search = params.q || "";

    const page = Number(params.page) || 1;
    const medicamentsPerPage = 3;
    const start = (page - 1) * medicamentsPerPage;

    
    const results = medicaments.filter((medicament) =>
        medicament.name.toLowerCase().includes(search.toLowerCase())
    )

    const totalPages = Math.ceil(results.length / medicamentsPerPage);
    
        if (results.length > 0 && (page < 1 || page > totalPages)) {
        redirect(`?q=${encodeURIComponent(search)}&page=1`);
    }
    const displayMedicaments = results.slice(start, start + medicamentsPerPage);


    return (
        <div className="p-16 ">
            {results.length === 0 && (
                    <div className="mt-8 rounded-xl border border-mist-300 bg-gray-50 p-6 text-xl text-gray-600">
                        No medicaments found for "{search}"
                    </div>
            )}
            
                
                {results.length > 0 && (
                    <>
                        <Results search={search} displayMedicaments={displayMedicaments}/>

                        <Pagination medicamentsPerPage={medicamentsPerPage}
                                totalMedicaments={results.length}
                                currentPage={page}
                                searchParams={params}
                            />
                    </>
                    
                )}
        </div>
    );
}