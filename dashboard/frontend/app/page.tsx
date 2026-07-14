'use client';
import DashTile from "./ui/DashTitle";
import Template from "./ui/Template";
import { HiOutlineArchiveBox } from "react-icons/hi2";
import { AiOutlineStock, AiOutlineWarning } from "react-icons/ai";
import { jakarta, inter } from "./ui/fonts";
import SearchBar from "./ui/nav_comps/searchBar";
import { IoFilterSharp } from "react-icons/io5";
import ProductTable from './ui/ProductTable'

export default function Home() {
    return (
        <div className="flex-1 min-h-[130vh] flex flex-col bg-[#F8F9FA]">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations."/>
                <div className="w-full min-h-[52vh] flex items-stretch justify-between px-6 2xl:px-16 min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16">
                    <div className="bg-white border border-gray-300 w-full 2xl:w-2/3 rounded-3xl h-auto 2xl:h-[60vh] min-h-150 min-[3840px]:min-h-150 flex flex-col shadow-sm">
                        <div className={`${jakarta.className} w-full pt-6 2xl:pt-8 min-[3840px]:pt-12 px-6 2xl:px-10 min-[3840px]:px-16 flex items-center justify-between shrink-0`}>
                            <h1 className="text-xl 2xl:text-2xl min-[3840px]:text-4xl font-bold">Products Insights</h1>
                            <select className="bg-gray-200 rounded-xl min-w-30 2xl:min-w-37.5 min-[3840px]:min-w-62.5 text-black font-semibold p-2 2xl:p-3 min-[3840px]:p-5 text-sm 2xl:text-lg min-[3840px]:text-2xl cursor-pointer outline-none">
                                <option value="week">This week</option>
                                <option value="month">This month</option>
                                <option value="year">This year</option>
                            </select>
                        </div>
                        <div className={`${jakarta.className} w-full px-6 2xl:px-10 min-[3840px]:px-16 py-6 2xl:py-8 min-[3840px]:py-12 flex items-stretch justify-between gap-4 2xl:gap-8 min-[3840px]:gap-12 shrink-0`}>

                            <div className="border border-gray-300 flex-1 p-5 2xl:p-6 min-[3840px]:p-10 rounded-3xl bg-gray-100 flex flex-col items-start justify-between transition-shadow hover:shadow-md">
                                <h1 className="text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold text-gray-600">Total Stock Listed</h1>
                                <p className="text-2xl 2xl:text-3xl min-[3840px]:text-5xl font-semibold my-2 2xl:my-4">521</p>
                                <p className="text-primary text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold flex items-center justify-center gap-2 2xl:gap-3">
                                    <HiOutlineArchiveBox className="text-lg 2xl:text-2xl min-[3840px]:text-4xl" /> Active Listings
                                </p>
                            </div>
                            <div className="border border-gray-300 flex-1 p-5 2xl:p-6 min-[3840px]:p-10 rounded-3xl bg-gray-100 flex flex-col items-start justify-between transition-shadow hover:shadow-md">
                                <h1 className="text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold text-gray-600">Products Searches</h1>
                                <p className="text-2xl 2xl:text-3xl min-[3840px]:text-5xl font-semibold my-2 2xl:my-4">1,024</p>
                                <p className="text-primary text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold flex items-center justify-center gap-2 2xl:gap-3">
                                    <AiOutlineStock className="text-lg 2xl:text-2xl min-[3840px]:text-4xl" /> +12%
                                </p>
                            </div>
                            <div className="border border-gray-300 flex-1 p-5 2xl:p-6 min-[3840px]:p-10 rounded-3xl bg-gray-100 flex flex-col items-start justify-between transition-shadow hover:shadow-md">
                                <h1 className="text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold text-gray-600">Low Stock Items</h1>
                                <p className="text-2xl 2xl:text-3xl min-[3840px]:text-5xl font-semibold text-red-700 my-2 2xl:my-4">18</p>
                                <p className="text-sm 2xl:text-xl min-[3840px]:text-3xl font-semibold flex items-center justify-center gap-2 2xl:gap-3 text-red-700">
                                    <AiOutlineWarning className="text-lg 2xl:text-2xl min-[3840px]:text-4xl" /> Action Needed
                                </p>
                            </div>
                        </div>
                        <div className="flex-1 border border-gray-200 bg-gray-50 rounded-3xl mx-6 2xl:mx-10 min-[3840px]:mx-16 mb-6 2xl:mb-10 min-[3840px]:mb-16 flex justify-center items-center min-h-37.5 2xl:min-h-50 min-[3840px]:min-h-100">
                            <p className={`${inter.className} text-sm 2xl:text-base min-[3840px]:text-2xl text-gray-500 font-medium`}>
                                Stock vs Search Demand Visualization
                            </p>
                        </div>
                    </div>
                   <div className="bg-white border border-gray-300 w-1/2 2xl:w-1/3 min-[3840px]:w-1/4 rounded-3xl h-auto 2xl:h-[60vh] min-h-150 min-[3840px]:min-h-150 flex flex-col shadow-sm">
                        <div className={`${jakarta.className} w-full pt-6 2xl:pt-8 px-6 2xl:px-10 flex items-center justify-between shrink-0`}>
                            <h1 className="text-xl 2xl:text-2xl min-[3840px]:text-4xl font-bold">Inbox</h1>
                            <h1 className="text-sm 2xl:text-base min-[3840px]:text-xl font-bold text-tertiary bg-red-100 rounded-2xl px-3 py-1 text-center">3 new</h1>
                        </div>
                        <div className="flex-1 mx-4 2xl:mx-8 my-4 p-2 flex flex-col gap-2 overflow-y-auto">
                            <div className="rounded-3xl p-4 flex flex-col gap-2 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948] transition-all cursor-pointer">
                                <div className={`flex justify-between items-center ${jakarta.className}`}>
                                    <h2 className="text-sm 2xl:text-base min-[3840px]:text-xl font-semibold">Client-1</h2>
                                    <p className="text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-500">10:80 PM</p>
                                </div>
                                <p className={`${inter.className} text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-700`}>
                                    Do you have any alternatives in stock for generic Lisinopril?
                                </p>
                            </div>
                            <div className="rounded-3xl p-4 flex flex-col gap-2 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948] transition-all cursor-pointer">
                                <div className={`flex justify-between items-center ${jakarta.className}`}>
                                    <h2 className="text-sm 2xl:text-base min-[3840px]:text-xl font-semibold">Client-2</h2>
                                    <p className="text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-500">8:50 PM</p>
                                </div>
                                <p className={`${inter.className} text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-700`}>
                                    Could you check if you have any comparable alternatives to over-the-counter ibuprofen in stock?
                                </p>
                            </div>

                            <div className="rounded-3xl p-4 flex flex-col gap-2 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948] transition-all cursor-pointer">
                                <div className={`flex justify-between items-center ${jakarta.className}`}>
                                    <h2 className="text-sm 2xl:text-base min-[3840px]:text-xl font-semibold">Client-3</h2>
                                    <p className="text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-500">5:13 AM</p>
                                </div>
                                <p className={`${inter.className} text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-700`}>
                                    Are you restocking the organic cough syrup anytime soon?
                                </p>
                            </div>
                            <div className="rounded-3xl p-4 flex flex-col gap-2 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948] transition-all cursor-pointer">
                                <div className={`flex justify-between items-center ${jakarta.className}`}>
                                    <h2 className="text-sm 2xl:text-base min-[3840px]:text-xl font-semibold">Client-3</h2>
                                    <p className="text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-500">5:13 AM</p>
                                </div>
                                <p className={`${inter.className} text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-700`}>
                                    Are you restocking the organic cough syrup anytime soon?
                                </p>
                            </div>
                            <div className="rounded-3xl p-4 flex flex-col gap-2 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948] transition-all cursor-pointer">
                                <div className={`flex justify-between items-center ${jakarta.className}`}>
                                    <h2 className="text-sm 2xl:text-base min-[3840px]:text-xl font-semibold">Client-3</h2>
                                    <p className="text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-500">5:13 AM</p>
                                </div>
                                <p className={`${inter.className} text-xs 2xl:text-sm min-[3840px]:text-lg text-gray-700`}>
                                    Are you restocking the organic cough syrup anytime soon?
                                </p>
                            </div>

                        </div>
                        <div className="px-6 2xl:px-10 pb-6 2xl:pb-8 pt-2 shrink-0">
                            <button className="w-full font-semibold text-sm 2xl:text-base min-[3840px]:text-xl text-primary bg-second h-10 2xl:h-12 min-[3840px]:h-16 rounded-xl hover:opacity-90 transition-opacity cursor-pointer">
                                View All Messages
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex-1 border border-gray-300 min-h-0 bg-white rounded-3xl ml-15 mr-15 mt-5 mb-8 flex flex-col">
                    <div className={`${jakarta.className} w-full pt-6 2xl:pt-8 min-[3840px]:pt-12 px-6 2xl:px-10 min-[3840px]:px-16 flex items-center justify-between shrink-0`}>
                        <h1 className="text-xl 2xl:text-2xl min-[3840px]:text-4xl font-bold">Products Managment</h1>
                        <div className="flex justify-center items-center gap-10">
                            <SearchBar />
                            <div className="cursor-pointer"><IoFilterSharp size={20}/></div>
                        </div>
                    </div>
                    <div className="flex-1 min-h-0 w-full pb-4">
                        <ProductTable />
                    </div>
                </div>
            </Template>
        </div>
    );  
}