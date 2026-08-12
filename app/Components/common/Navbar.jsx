import SearchBar from "./Searchbar"

export default function NavBar({searchVal, setSearchVal, displayBar, setDisplayBar})
{

    return(
        <nav className="flex bg-white z-5 items-center justify-between p-4 gap-10 border border-mist-200 sticky top-0 bg-white">
            <div className="flex items-center">
                 <div className="text-xl font-bold text-green-900">
                    PureApothecary
                </div>
            </div>
            <div onClick={(e) => e.stopPropagation()} className="hidden w-1/3  gap-2 rounded-xl bg-mist-100 items-center shrink-0 px-3 sm:flex relative">
                <SearchBar searchVal={searchVal} setSearchVal={setSearchVal}/>
            </div>
            <div className="hidden items-center gap-6 sm:flex pr-3">
                <a href="#" className="text-mist-400">Sign in</a>
                <a href="#" className="px-4 py-2 bg-green-700 text-white rounded-xl">Sign up</a>
            </div>
            <div className="flex gap-3 justify-center sm:hidden">
                <button onClick={(e) => { e.stopPropagation(); setDisplayBar(!displayBar); setSearchVal('')}} className="flex items-center gap-2 bg-mist-100 px-3 py-2 rounded-xl">
                    <img src="/search-icon.svg" alt="" className="w-4" />
                </button>
                <button className="">☰</button>
                
            </div>
            {displayBar  && (
            <div onClick={(e) => e.stopPropagation()} className="absolute flex items-center gap-3 justify-center left-0 top-full w-full bg-white p-4 shadow-md sm:hidden">
                <SearchBar
                    searchVal={searchVal}
                    setSearchVal={setSearchVal}
                />
            </div>)}
        </nav>
    )
}