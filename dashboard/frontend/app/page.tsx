'use client';
import DashTile from "./ui/DashTitle";
import Template from "./ui/Template";
import { Plus_Jakarta_Sans } from 'next/font/google';


const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

export default function Home() {
    return (
        <div className="flex-1 min-h-screen flex flex-col bg-[#F8F9FA]">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations."/>
                <div className="min-w-full min-h-[52vh] flex items-center justify-between px-15 gap-5">
                    <div className="bg-white border border-gray-300 w-2/3 rounded-3xl min-h-[50vh]">
                        <div className={ `${jakarta.className} min-w-full h-1/4 p-10 flex items-center justify-between `}>
                            <h1 className={`text-3xl font-bold`}>Products Insights</h1>
                            <select className=" bg-gray-200 rounded-xl min-h-12 min-w-35 text-black font-semibold p-2 text-xl">
                                <option value="week">This week</option>
                                <option value="month">This month</option>
                                <option value="year">This year</option>
                            </select>
                        </div>
                        <div className={ `${jakarta.className} min-w-full h-1/4 p-10 flex items-center justify-between `}>
                            <div className="border border-grey-500 w-1/3 min-h-full"></div>
                            <div></div>
                            <div></div>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-300 w-1/3 rounded-3xl min-h-[50vh]">

                    </div>
                </div>
                <div className="flex-1 border border-gray-300 bg-white rounded-3xl ml-15 mr-15 mt-5 mb-8">

                </div>
            </Template>
        </div>
    );
}