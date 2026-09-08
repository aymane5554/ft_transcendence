"use client";

import { useEffect, useRef, useState } from "react";
import SearchBar from "./Searchbar";
import Link from "next/link";

export default function NavBar() {
    const [searchVal, setSearchVal] = useState("");
    const [displayBar, setDisplayBar] = useState(false);

    const navRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setSearchVal("");
                setDisplayBar(false);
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
                <div className="text-xl font-bold text-green-900">
                    PureApothecary
                </div>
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
                <a href="#" className="text-mist-400">
                    Sign in
                </a>

                <a
                    href="#"
                    className="px-4 py-2 bg-green-700 text-white rounded-xl"
                >
                    Sign up
                </a>
            </div>

            <div className="flex gap-3 justify-center  sm:hidden">
                <button
                    onClick={() => {
                        setDisplayBar(!displayBar);
                        setSearchVal("");
                    }}
                    className="flex items-center gap-10 rounded-xl"
                >
                    <span className="material-symbols-outlined">search</span>
                </button>

                <span className="material-symbols-outlined">menu</span>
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
        </nav>
    );
}