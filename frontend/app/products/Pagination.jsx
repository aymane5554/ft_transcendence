"use client";
import Link from "next/link";

export default function Pagination({ searchParams, medicamentsPerPage, totalMedicaments, currentPage }) {
    const totalPages = Math.max(1, Math.ceil(totalMedicaments / medicamentsPerPage));

    const getPageItems = () => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, index) => index + 1);
        }

        const pages = new Set([1, totalPages]);

        if (currentPage <= 3) {
            [2, 3, 4, 5].forEach((page) => pages.add(page));
            pages.add(6);
            return Array.from(pages).sort((a, b) => a - b).flatMap((page, index, arr) => {
                const next = arr[index + 1];
                if (next !== undefined && next - page > 1) {
                    return [page, "..."];
                }
                return [page];
            });
        }

        if (currentPage >= totalPages - 2) {
            [totalPages - 5, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1].forEach((page) => pages.add(page));
            return Array.from(pages).sort((a, b) => a - b).flatMap((page, index, arr) => {
                const next = arr[index + 1];
                if (next !== undefined && next - page > 1) {
                    return [page, "..."];
                }
                return [page];
            });
        }

        [currentPage - 1, currentPage, currentPage + 1].forEach((page) => pages.add(page));
        return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages]
            .filter((page, index, arr) => page !== undefined && !(page === "..." && arr[index - 1] === "..."));
    };

    const pageItems = getPageItems();

    return (
        <nav>
            <ul className="mt-15 flex justify-center flex-wrap gap-2">
                {pageItems.map((item, index) => {
                    if (item === "...") {
                        return (
                            <li key={`ellipsis-${index}`} className="flex items-center justify-center rounded px-3 py-2 text-gray-500">
                                ...
                            </li>
                        );
                    }

                    const number = Number(item);
                    const params = new URLSearchParams(searchParams);
                    params.set("page", number.toString());

                    return (
                        <li key={number}>
                            <Link
                                href={`?${params.toString()}`}
                                className={`rounded px-4 py-2 ${
                                    currentPage === number
                                        ? "bg-green-900 text-white"
                                        : "bg-gray-200"
                                }`}
                            >
                                {number}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}