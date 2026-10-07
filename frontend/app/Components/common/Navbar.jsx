"use client";

import { useEffect, useRef, useState } from "react";
import SearchBar from "./Searchbar";
import Link from "next/link";

export default function NavBar() {

    const [searchVal, setSearchVal] = useState("");
    const [displayBar, setDisplayBar] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [logged, setLogged] = useState(false)
    const navRef = useRef(null);
    const [results, setResults] = useState([]);


    async function onLogout()
    {
        try
        {
            await fetch('http://localhost:4000/auth/verify-token', {
                credentials: 'include'
            })
            setLogged(false);
        }
        catch(error)
        {
            setLogged(false);
        }
    }
    useEffect(() => {
        // async function  verifyToken()
        // {
        //     try
        //     {
        //         const response = await fetch(`http://localhost:4000/auth/verify-token`,
        //             {credentials: "include"}
        //         )
        //         setLogged(response.ok)
        //     }
        //     catch(error)
        //     {
        //         setLogged(false)
        //     }
        // }


        function handleClickOutside(e) {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setSearchVal("");
                setDisplayBar(false);
                setMenuOpen(false);
                setProfileMenuOpen(false);
                setResults([])
            }
        }

        document.addEventListener("click", handleClickOutside);
        verifyToken();
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, []);

    return (
        <nav
            ref={navRef}
            className="flex bg-white z-5 items-center justify-between p-4 gap-10 border border-mist-200 sticky top-0"
        >
            <div className="flex items-center">
                <Link href="/" className="text-xl font-bold text-green-900 cursor-pointer">
                    PureApothecary
                </Link>
            </div>

            <div className="hidden w-1/3 gap-2 rounded-xl bg-mist-100 items-center shrink-0 px-3 sm:flex relative">
                <SearchBar
                    searchVal={searchVal}
                    setSearchVal={setSearchVal}
                    displayBar={displayBar}
                    setDisplayBar={setDisplayBar}
                    results={results}
                    setResults={setResults}
                />
            </div>

            <div className="hidden items-center gap-6 sm:flex pr-3">
                {
                    logged ? 
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setProfileMenuOpen((open) => !open)}
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                            aria-label="Open profile menu"
                        >
                            <span className="material-symbols-outlined">account_box</span>
                        </button>

                        {profileMenuOpen && (
                            <div className="absolute right-0 top-[calc(100%+0.75rem)] z-30 min-w-44 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setProfileMenuOpen(false);
                                        onLogout?.();
                                    }}
                                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    <span>Logout</span>
                                    <span className="material-symbols-outlined !text-base">logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                    :
                    <>
                        <Link href="/login" className="text-mist-400">
                            Sign in
                        </Link>

                        <Link
                            href="/Signup"
                            className="px-4 py-2 bg-green-700 text-white rounded-xl"
                        >
                            Sign up
                        </Link>
                    </>

                    
                }
            </div>

            <div className="flex gap-3 justify-center sm:hidden cursor-pointer">
                <button
                    onClick={() => {
                        setDisplayBar(!displayBar);
                        setMenuOpen(false);
                        setSearchVal("");
                    }}
                    className="flex items-center gap-10 rounded-xl "
                >
                    <span className="material-symbols-outlined">search</span>
                </button>

                <button
                    onClick={() => {
                        setMenuOpen(!menuOpen);
                        setDisplayBar(false);
                    }}
                    className="flex items-center rounded-xl cursor-pointer"
                >
                    <span className="material-symbols-outlined">menu</span>
                </button>
            </div>

            {displayBar && (
                <div className="absolute flex items-center gap-3 justify-center left-0 top-full w-full bg-white p-4 shadow-md sm:hidden">
                    <SearchBar
                        searchVal={searchVal}
                        setSearchVal={setSearchVal}
                        displayBar={displayBar}
                        setDisplayBar={setDisplayBar}
                        results={results}
                        setResults={setResults}
                    />
                </div>
            )}

            {menuOpen && (
                <div className="fixed inset-0 z-20 sm:hidden">
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setMenuOpen(false)}
                        className="absolute inset-0 bg-slate-900/35"
                    />

                    <aside className="absolute right-0 top-0 h-full w-72 bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Menu</p>
                            <button
                                type="button"
                                onClick={() => setMenuOpen(false)}
                                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                                aria-label="Close menu panel"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <div className="mt-8 flex flex-col gap-3">
                            {logged ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onLogout?.();
                                    }}
                                    className="rounded-2xl bg-green-700 px-4 py-3 text-left text-base font-semibold text-white"
                                >
                                    Logout
                                </button>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-2xl border border-slate-200 px-4 py-3 text-base font-medium text-slate-700"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Sign in
                                    </Link>

                                    <Link
                                        href="/Signup"
                                        className="rounded-2xl bg-green-700 px-4 py-3 text-base font-semibold text-white"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        Sign up
                                    </Link>
                                </>
                            )}
                        </div>
                    </aside>
                </div>
            )}
        </nav>
    );
}