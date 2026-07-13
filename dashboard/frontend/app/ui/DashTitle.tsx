import { Plus_Jakarta_Sans } from 'next/font/google';
import SearchBar from './nav_comps/searchBar';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

export default function DashTile({ title, desc }: { title: string; desc: string })
{
    return (
        <div className={`w-full px-8 md:px-12 lg:px-16 py-12 ${jakarta.className}`}>
            <div className="flex flex-col xl:flex-row justify-between items-center gap-8 w-full">
                <div className="flex-1 w-full min-w-max">
                    <h1 className="text-black text-4xl md:text-5xl 2xl:text-6xl font-bold tracking-tight whitespace-nowrap ">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-l mt-4 ml-2">
                        {desc}
                    </p>
                </div>

                <div className="flex-1 flex w-full justify-center">
                    <SearchBar />
                </div>
                <div className="flex-0 flex w-full justify-end">
                    <button className="w-14 h-14 2xl:w-16 2xl:h-16 shrink-0 bg-gray-100 hover:bg-gray-200 transition-colors rounded-full border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                        <span className="text-gray-600 font-bold 2xl:text-lg">JD</span>
                    </button>
                </div>

            </div>
        </div>
    );
}