import { Plus_Jakarta_Sans } from 'next/font/google';
import SearchBar from './nav_comps/searchBar';
import { poppins } from './fonts';

export default function DashTile({ title, desc }: { title: string; desc: string })
{
    return (
        <div className={`w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:pt-12 ${poppins.className}`}>
            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                <div className="flex-1 w-full xl:min-w-max text-center xl:text-left">
                    <h1 className="text-black text-2xl sm:text-4xl md:text-5xl 2xl:text-6xl font-bold tracking-tight whitespace-normal xl:whitespace-nowrap">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-lg mt-2 sm:mt-4 xl:ml-2">
                        {desc}
                    </p>
                </div>
            </div>
        </div>
    );
}
