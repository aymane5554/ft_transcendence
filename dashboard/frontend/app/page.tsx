'use client';
import DashTile from "./ui/DashTitle";
import Template from "./ui/Template";
import { HiOutlineArchiveBox } from "react-icons/hi2";
import { AiOutlineStock, AiOutlineWarning } from "react-icons/ai";
import { jakarta, inter } from "./ui/fonts";

export default function Home() {
    return (
        <div className="flex-1 min-h-screen flex flex-col bg-[#F8F9FA]">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations."/>
                <div className="min-w-full min-h-[52vh] flex items-center justify-between px-15 gap-5">
                    <div className="bg-white border border-gray-300 w-2/3 rounded-3xl h-[50vh] flex flex-col">
                        <div className={ `${jakarta.className} min-w-full pt-7 pl-10 pr-10 flex items-center justify-between `}>
                            <h1 className={`text-2xl font-bold`}>Products Insights</h1>
                            <select className="bg-gray-200 rounded-xl min-h-6 min-w-30 text-black font-semibold p-2 text-xl">
                                <option value="week">This week</option>
                                <option value="month">This month</option>
                                <option value="year">This year</option>
                            </select>
                        </div>
                        <div className={ `${jakarta.className} min-w-full h-[40%] p-10 flex items-center justify-between`}>
                            <div className="border border-gray-300 w-[30%] p-5 gap-5 min-h-full rounded-3xl bg-gray-100 flex flex-col items-start justify-between">
                                <h1 className="text-xl font-semibold text-gray-600">Total Stock Listed</h1>
                                <p className="text-3xl font-semibold ">521</p>
                                <p className={`text-primary text-xl font-semibold flex items-center justify-center gap-3`}>
                                    <HiOutlineArchiveBox /> Active Listings</p>
                            </div>
                             <div className="border border-gray-300 w-[30%] p-5 gap-5 min-h-full rounded-3xl bg-gray-100 flex flex-col items-start justify-between">
                                <h1 className="text-xl font-semibold text-gray-600">Products Searches</h1>
                                <p className="text-3xl font-semibold ">1,024</p>
                                <p className={`text-primary text-xl font-semibold flex items-center justify-center gap-3`}>
                                    <AiOutlineStock /> +12%</p>
                            </div>
                            <div className="border border-gray-300 w-[30%] p-5 gap-5 min-h-full rounded-3xl bg-gray-100 flex flex-col items-start justify-between">
                                <h1 className="text-xl font-semibold text-gray-600">Low Stock Items</h1>
                                <p className="text-3xl font-semibold text-red-700">18</p>
                                <p className={` text-xl font-semibold flex items-center justify-center gap-3 text-red-700`}>
                                    <AiOutlineWarning /> Action Needed</p>
                            </div>
                        </div>
                        <div className=" flex-1 border border-gray-100 rounded-3xl mx-10 mb-10 justify-center items-center flex">
                            <p className={`${inter.className}`}>Stock vs Search Demand Visualization</p>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-300 w-1/3 rounded-3xl min-h-[50vh] flex flex-col">
                         <div className={ `${jakarta.className} min-w-full pt-7 pl-10 pr-10 flex items-center justify-between `}>
                            <h1 className={`text-2xl font-bold`}>Inbox</h1>
                            <h1 className={`text-base font-bold text-tertiary bg-red-100 rounded-2xl w-15 text-center`}>3 new</h1>
                        </div>
                        <div className="flex-1 m-10 mt-3 p-2 flex flex-col gap-2">
                            <div className="h-30 rounded-3xl p-2 flex flex-col justify-between pb-7 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948]">
                                <div className={`flex justify-between items-center p-2 ${jakarta.className}`}>
                                    <h2 className="text-base font-semibold">Client-1</h2>
                                    <p className="text-sm text-gray-500">10:80 PM</p>
                                </div>
                                <p className={`${inter.className} text-gray-700 p-2`}>
                                    Do you have any alternatives in stock for generic Lisinopril?
                                </p>
                            </div>
                            <div className="h-30 rounded-3xl p-2 flex flex-col justify-between pb-7 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948]">
                                <div className={`flex justify-between items-center p-2 ${jakarta.className}`}>
                                    <h2 className="text-base font-semibold">Client-2</h2>
                                    <p className="text-sm text-gray-500">8:50 PM</p>
                                </div>
                                <p className={`${inter.className} text-gray-700 p-2`}>
                                    Could you check if you have any comparable alternatives to over-the-counter ibuprofen in stock?
                                </p>
                            </div>
                            <div className="h-30 rounded-3xl p-2 flex flex-col justify-between pb-7 hover:bg-gray-200 hover:shadow-[-5px_0_0_0_#006948]">
                                <div className={`flex justify-between items-center p-2 ${jakarta.className}`}>
                                    <h2 className="text-base font-semibold">Client-3</h2>
                                    <p className="text-sm text-gray-500">5:13 AM</p>
                                </div>
                                <p className={`${inter.className} text-gray-700 p-2`}>
                                    Are you restocking the organic cough syrup anytime soon?
                                </p>
                            </div>
                        </div>
                        <button className="mb-10 font-semibold text-sm text-primary bg-second mx-10 h-10 rounded-xl">View All Messages</button>
                    </div>
                </div>
                <div className="flex-1 border border-gray-300 bg-white rounded-3xl ml-15 mr-15 mt-5 mb-8">

                </div>
            </Template>
        </div>
    );
}