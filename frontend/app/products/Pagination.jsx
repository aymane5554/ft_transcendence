import Link from "next/link";

function buildPageHref(searchParams, page) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(searchParams || {})) {
        if (value !== undefined && value !== null && value !== "") {
            params.set(key, String(value));
        }
    }

    params.set("page", String(page));
    return `?${params.toString()}`;
}

export default function Pagination({ totalPages, currentPage, searchParams }) {
    if (totalPages <= 1) {
        return null;
    }

    const visiblePages = [];
    const startPage = Math.max(1, currentPage - 1);
    const endPage = Math.min(totalPages, currentPage + 1);

    for (let page = startPage; page <= endPage; page += 1) {
        visiblePages.push(page);
    }

    return (
        <nav
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
            aria-label="Pagination"
        >
            <Link
                href={buildPageHref(searchParams, Math.max(1, currentPage - 1))}
                aria-disabled={currentPage === 1}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${currentPage === 1 ? "pointer-events-none border-mist-200 bg-gray-100 text-gray-400" : "border-mist-300 bg-white text-gray-700 hover:border-green-700 hover:text-green-800"}`}
            >
                Previous
            </Link>

            {startPage > 1 && (
                <>
                    <Link
                        href={buildPageHref(searchParams, 1)}
                        className="rounded-full border border-mist-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-green-700 hover:text-green-800"
                    >
                        1
                    </Link>
                    {startPage > 2 && <span className="px-2 text-gray-400">...</span>}
                </>
            )}

            {visiblePages.map((page) => (
                <Link
                    key={page}
                    href={buildPageHref(searchParams, page)}
                    aria-current={page === currentPage ? "page" : undefined}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${page === currentPage ? "border-green-800 bg-green-800 text-white" : "border-mist-300 bg-white text-gray-700 hover:border-green-700 hover:text-green-800"}`}
                >
                    {page}
                </Link>
            ))}

            {endPage < totalPages && (
                <>
                    {endPage < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
                    <Link
                        href={buildPageHref(searchParams, totalPages)}
                        className="rounded-full border border-mist-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-green-700 hover:text-green-800"
                    >
                        {totalPages}
                    </Link>
                </>
            )}

            <Link
                href={buildPageHref(searchParams, Math.min(totalPages, currentPage + 1))}
                aria-disabled={currentPage === totalPages}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${currentPage === totalPages ? "pointer-events-none border-mist-200 bg-gray-100 text-gray-400" : "border-mist-300 bg-white text-gray-700 hover:border-green-700 hover:text-green-800"}`}
            >
                Next
            </Link>
        </nav>
    );
}
