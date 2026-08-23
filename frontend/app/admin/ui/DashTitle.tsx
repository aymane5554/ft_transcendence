import { Plus_Jakarta_Sans } from 'next/font/google';
import SearchBar from './nav_comps/searchBar';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

export default function DashTile({ title, desc }: { title: string; desc: string })
{
    return (
        <div className={`w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-12 ${jakarta.className}`}>
            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                <div className="flex-1 w-full xl:min-w-max text-center xl:text-left">
                    <h1 className="text-black text-2xl sm:text-4xl md:text-5xl 2xl:text-6xl font-bold tracking-tight whitespace-normal xl:whitespace-nowrap">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-lg mt-2 sm:mt-4 xl:ml-2">
                        {desc}
                    </p>
                </div>

                <div className="flex-1 flex w-full justify-center">
                    <SearchBar />
                </div>
                <div className="hidden xl:flex flex-none w-full xl:w-auto justify-center xl:justify-end">
                    <button className="w-12 h-12 sm:w-14 sm:h-14 2xl:w-16 2xl:h-16 shrink-0 bg-gray-100 hover:bg-gray-200 transition-colors rounded-full border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                        <span className="text-gray-600 font-bold text-sm sm:text-base 2xl:text-lg">JD</span>
                    </button>
                </div>

            </div>
        </div>
    );
}
