import { Plus_Jakarta_Sans } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

export default function DashTile({ title, desc }: { title: string; desc: string })
{
    return (
        <div className={`w-full px-8 md:px-12 lg:px-16 py-12 mt-10 ${jakarta.className}`}>
            <div className="flex flex-col xl:flex-row justify-between items-center gap-8 w-full ml-10">
                <div className="flex-1 w-full min-w-max">
                    <h1 className="text-black text-5xl md:text-6xl 2xl:text-7xl font-bold tracking-tight whitespace-nowrap ">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-xl mt-4 ml-2">
                        {desc}
                    </p>
                </div>

                <div className="flex-1 flex w-full justify-center">
                    <div className="relative w-full max-w-2xl">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-5 pointer-events-none">
                            <svg
                                aria-hidden="true"
                                className="w-6 h-6 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                        </div>
                        <input
                            type="search"
                            className="block w-full p-4 pl-14 2xl:p-5 2xl:pl-16 text-base 2xl:text-lg text-gray-900 border border-gray-200 rounded-4xl bg-white focus:border-[#006948] outline-none transition-all"
                            placeholder="Search medicines, products..."
                        />
                    </div>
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