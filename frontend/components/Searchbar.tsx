"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type SearchBarProps = {
    className?: string;
    autoFocus?: boolean;
};

type Medicament = {
    pr_id: string | number;
    name?: string;
    ppm_price?: string | number;
};

export default function SearchBar({ className = "", autoFocus = false }: SearchBarProps) {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [searchVal, setSearchVal] = useState<string>("");
    const [results, setResults] = useState<Medicament[]>([]);
    const [displayBar, setDisplayBar] = useState(false);

    const display_results = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchVal(event.target.value);
        setDisplayBar(true);
    };

    useEffect(() => {
        if (!searchVal.trim()) {
            setResults([]);
            setDisplayBar(false);
            return;
        }
        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_SEARCH_API}/search?q=${encodeURIComponent(searchVal)}`,
                    { signal: controller.signal }
                );
                const data: unknown = await response.json();

                setResults(Array.isArray(data) ? (data as Medicament[]) : []);
                setDisplayBar(true);
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }
                setResults([]);
            }
        }, 500);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchVal]);

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent | TouchEvent) {
            const target = event.target;

            if (containerRef.current && target instanceof Node && !containerRef.current.contains(target)) {
                setSearchVal("");
                setResults([]);
                setDisplayBar(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("touchstart", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
        };
    }, []);

    function triggerSearch(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const searchValue = formData.get("search");
        const search = typeof searchValue === "string" ? searchValue.trim() : "";
        if (!search) {
            return;
        }
        router.push(`/products?q=${encodeURIComponent(search)}`);
        setSearchVal("");
        setResults([]);
        setDisplayBar(false);
    }

    return (
        <div ref={containerRef} className={`relative w-full ${className}`}>
            <form onSubmit={triggerSearch} className="relative w-full">
                <label htmlFor="site-search" className="sr-only">
                    Search Medicaments
                </label>
                <span
                    aria-hidden="true"
                    className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-caption"
                >
                    search
                </span>
                <input
                    id="site-search"
                    type="search"
                    name="search"
                    value={searchVal}
                    autoFocus={autoFocus}
                    onChange={display_results}
                    onFocus={() => searchVal.trim() && setDisplayBar(true)}
                    placeholder="Search Medicaments.."
                    className="h-10 w-full rounded-[10px] border border-(--borders) bg-white py-2 pl-10 pr-3 text-sm text-primary outline-none placeholder:text-caption focus:border-(--primary) focus:ring-2 focus:ring-(--secondary)"
                />
            </form>
            {displayBar && results.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl  bg-white shadow-lg">
                    {results.map((medicament) => {
                        const medicamentName = medicament.name?.trim();

                        return (
                            <button
                                key={medicament.pr_id}
                                type="button"
                                onClick={() => {
                                    if (!medicamentName) {
                                        return;
                                    }

                                    router.push(`/products?q=${encodeURIComponent(medicamentName)}`);
                                    setSearchVal("");
                                    setResults([]);
                                    setDisplayBar(false);
                                }}
                                className="flex w-full gap-5 border-b border-(--borders) p-3 text-left last:border-b-0 hover:bg-gray-100"
                            >
                                <img src="/pic.jpg" alt="" className="w-16" />
                                <div>
                                    <h3>{medicament.name}</h3>
                                    <p className="text-green-600">{medicament.ppm_price} Dhs</p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}