"use client";

import { useEffect, useRef, useState } from "react";
import SearchBar from "./Searchbar";
import Link from "next/link";

export default function NavBar() {

    const [searchVal, setSearchVal] = useState("");
    const [displayBar, setDisplayBar] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const navRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setSearchVal("");
                setDisplayBar(false);
                setMenuOpen(false);
            }
        }

        document.addEventListener("click", handleClickOutside);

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
                />
            </div>

            <div className="hidden items-center gap-6 sm:flex pr-3">
                <Link href="/Signin" className="text-mist-400">
                    Sign in
                </Link>

                <Link
                    href="/Signup"
                    className="px-4 py-2 bg-green-700 text-white rounded-xl"
                >
                    Sign up
                </Link>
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
                            <Link
                                href="/Signin"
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
                        </div>
                    </aside>
                </div>
            )}
        </nav>
    );
}