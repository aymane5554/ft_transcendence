'use client';
import DashTile from "../../components/DashTitle";
import Template from "../../components/Template";
import { HiOutlineArchiveBox, HiOutlineEnvelope, HiOutlineClock } from "react-icons/hi2";
import { AiOutlineWarning } from "react-icons/ai";
import { MdSecurity } from "react-icons/md";
import { poppins, inter } from "../fonts";
import { useEffect, useState } from "react";
import { set_toast } from "@/utils/toast";
import DashboardSkeleton from "./ui/DashboardSkeleton";
import { useRouter } from "next/navigation";

interface DashboardOverview
{
    totalManaged: number;
    inStockCount: number;
    outOfStockCount: number;
    unreadMessages: number;
    conversations: conversations[];
    isOnGuardToday: boolean;
    schedule: todayschedulepayload | null;
}

export interface todayschedulepayload
{
    morning_open: string | null;
    morning_close: string | null;
    evening_open: string | null;
    evening_close: string | null;
}

interface conversations{
    convId: string;
    senderId: string;
    name: string;
    initials: string;
    rawtime: Date;
    time: string;
    preview: string;
    unread: boolean;
}

const toMin = (time: string) => {
    const [hour, min] = time.split(':').map(Number);
    return hour * 60 + min;
}

const toTime = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const min = mins % 60;

    return `${hours}H${min}mins`
}

export default function Home() {
    const router = useRouter();

    const [data, setData] = useState<DashboardOverview | null>(null);
    const [loading, setLoading] = useState(true);

    const [now, setNow] = useState(new Date());

    const getstatus = (schedule: todayschedulepayload | null | undefined) => {
        if (!schedule)
            return { open: false, text: ''}
        const n = now.getHours() * 60 + now.getMinutes();
        if ((schedule.morning_open && schedule.morning_close) && n >= toMin(schedule.morning_open) && n < toMin(schedule.morning_close))
            return { open: true, text: `closes in ${toTime(toMin(schedule.morning_close) - n)}` }
        else if ((schedule.evening_open && schedule.evening_close) && n >= toMin(schedule.evening_open) && n < toMin(schedule.evening_close))
            return { open: true, text: `closes in ${toTime(toMin(schedule.evening_close) - n)}` }
        else
            return { open: false, text: ''}
    };


    const fetching_data = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/overview`, {
                credentials: 'include'
            });
            
            const json = await response.json();

            if (!response.ok) {
                set_toast(json.message || json.error.message || 'failed to fetch data', 0);
                return;
            }

            setData(json);
        } catch (err: any) {
            set_toast('failed to fetch data', 0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetching_data();
        if (data?.schedule)
        {
            const id = setInterval(() => setNow(new Date()), 30000);
            return () => clearInterval(id);
        }
    }, []);

    const unreadMessages = data?.unreadMessages;
    const inStockCount = data?.inStockCount;
    const outOfStockCount = data?.outOfStockCount;
    const totalManaged = data?.totalManaged;
    const isOnGuardToday = data?.isOnGuardToday;
    const todayschedule = data?.schedule;

    const status = getstatus(todayschedule);

    const conversations = data?.conversations || [];
    conversations?.forEach(conv => {
        conv.time = new Date(conv.rawtime).toDateString();
    });

    return (
        <div className="flex-1 min-h-screen flex flex-col">
            <Template>
                <DashTile title="Dashboard Hub" desc="Overview of pharmacy performance and operations." />

            {loading ? (
                <DashboardSkeleton />
            ) : (
            <>
                <div className="w-full flex flex-col lg:flex-row items-stretch justify-between px-6 min-[3840px]:px-32 gap-6 2xl:gap-15 min-[3840px]:gap-30">

                    <div className="bg-white border border-gray-300 flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer" 
                        onClick={() => { router.push("/dashboard/messages"); }}>
                        <div className={`${poppins.className} flex items-center justify-between mb-4`}>
                            <h1 className="text-lg 2xl:text-xl font-bold">Messages</h1>
                            <span className="text-(--tertiary) bg-gray-100 p-2 rounded-full"><HiOutlineEnvelope size={20} /></span>
                        </div>
                        <div>
                            <p className={`${poppins.className} text-3xl 2xl:text-4xl font-semibold text-(--tertiary)`}>{unreadMessages}</p>
                            <p className={`${inter.className} text-sm text-gray-500 mt-1`}>Unread priority messages</p>
                        </div>
                    </div>

                    <div className="bg-white lg:hidden border border-gray-300 flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => { router.push("/dashboard/stock"); }}>
                        <div className={`${poppins.className} flex items-center justify-between mb-4`}>
                            <h1 className="text-lg 2xl:text-xl font-bold">Stock Status</h1>
                            <span className="text-(--tertiary) bg-gray-100 p-2 rounded-full"><HiOutlineArchiveBox size={20} /></span>
                        </div>
                        <div className="flex gap-8">
                            <div>
                                <p className={`${poppins.className} text-3xl 2xl:text-4xl font-semibold text-(--tertiary)`}>{inStockCount}</p>
                                <p className={`${inter.className} text-sm text-gray-500 mt-1`}>In Stock</p>
                            </div>
                            <div>
                                <p className={`${poppins.className} text-3xl 2xl:text-4xl font-semibold text-red-700`}>{outOfStockCount}</p>
                                <p className={`${inter.className} text-sm text-gray-500 mt-1`}>Out of Stock</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-(--secondary)/20 border border-(--primary) flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                     onClick={() => { router.push("/dashboard/guard"); }}>
                        <div className={`${poppins.className} flex items-center justify-between mb-4`}>
                            <h1 className="text-lg 2xl:text-xl font-bold">Today Guard Duty</h1>
                            <span className="text-(--tertiary) bg-white p-2 rounded-full shadow-sm"><MdSecurity size={20} /></span>
                        </div>
                        <div>
                            <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full mb-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${isOnGuardToday ? 'bg-(--tertiary)' : 'bg-gray-300'}`}></span>
                                <span className={`${poppins.className} text-xs font-semibold text-(--tertiary)`}>{isOnGuardToday ? 'Active Shift' : 'No Shift'}</span>
                            </div>
                            <p className={`${poppins.className} text-2xl 2xl:text-3xl font-semibold mt-1`}>{isOnGuardToday ? 'Yes' : 'No'}</p>
                            <p className={`${inter.className} text-sm text-gray-500 mt-1`}>Self-declared duty</p>
                        </div>
                    </div>
                </div>

                <div className="w-full hidden lg:flex flex-col lg:flex-row items-stretch justify-between px-6  min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16 mt-6 2xl:mt-8">

                    <div className="bg-white border border-gray-300 w-full rounded-3xl p-6 2xl:p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
                        <div className={`${poppins.className} flex items-center justify-between mb-6`}>
                            <h1 className="text-xl 2xl:text-2xl font-bold">My Stock Snapshot</h1>
                            <button className="text-(--tertiary) font-semibold text-sm hover:underline cursor-pointer" onClick={() => {
                                router.push("/dashboard/stock")
                            }}>View All</button>
                        </div>
                        <div className="flex-1 relative">
                            <div className="w-full h-full min-h-37.5 bg-gray-100 rounded-2xl flex items-center justify-center border border-gray-200">
                                <div className="text-center">
                                    <p className={`${poppins.className} text-3xl 2xl:text-4xl font-semibold`}>{totalManaged}</p>
                                    <p className={`${inter.className} text-gray-500`}>Total Products Managed</p>
                                </div>
                            </div>
                            <div className="absolute bottom-4 right-4 bg-red-100 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm border border-red-200">
                                <AiOutlineWarning size={20} />
                                <div>
                                    <p className={`${poppins.className} text-sm font-bold`}>{outOfStockCount} Products</p>
                                    <p className={`${inter.className} text-xs`}>Currently out-of-stock</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="w-full flex flex-col lg:flex-row mb-5 items-stretch justify-between px-6  min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16 mt-6 2xl:mt-8">

                    <div className="bg-white border border-gray-300 w-full lg:w-2/3 rounded-3xl p-6 2xl:p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
                        <div className={`${poppins.className} flex items-center justify-between mb-4`}>
                            <h1 className="text-xl 2xl:text-2xl font-bold">Inbox Preview</h1>
                            <span className={`${inter.className} text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full`}>Recent</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            {conversations.length > 0 ? conversations.map((c, i) => (
                                <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-100 hover:shadow-[-5px_0_0_0_#006948] rounded-xl transition-all cursor-pointer border-b border-gray-100 last:border-0">
                                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold ${c.unread ? 'bg-(--secondary)/30 text-(--tertiary)' : 'bg-gray-100 text-gray-500'}`}>
                                        {c.initials}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className={`${poppins.className} flex justify-between items-center`}>
                                            <h2 className="text-sm font-semibold">{c.name}</h2>
                                            <span className="text-xs text-gray-500">{c.time}</span>
                                        </div>
                                        <p className={`${inter.className} text-xs text-gray-600 truncate`}>{c.preview}</p>
                                    </div>
                                    <div className={`w-2.5 h-2.5 rounded-full ${c.unread ? 'bg-(--tertiary)' : 'bg-transparent'}`}></div>
                                </div>
                            )) : <div className={`w-full ${inter.className} text-gray-500 h-24 flex justify-center items-center`}>
                                    <p>no messages incoming</p>
                                </div>}
                        </div>
                        <button className="mt-4 w-full font-semibold text-sm text-(--tertiary) bg-(--secondary) h-10 rounded-xl hover:opacity-90 transition-opacity cursor-pointer" 
                        onClick={() => { router.push("/dashboard/messages"); }}>
                            View All Messages
                        </button>
                    </div>

                    <div className="bg-white border border-gray-300 w-full lg:w-1/3 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow max-h-70"
                        onClick={() => router.push('/dashboard/schedule')}>
                        <div className={`${poppins.className} flex items-center justify-between mb-4`}>
                            <h1 className="text-lg 2xl:text-xl font-bold">Opening Hours</h1>
                            <span className="text-(--tertiary) bg-gray-100 p-2 rounded-full">
                            <HiOutlineClock size={20} />
                            </span>
                        </div>

                        <div>
                            <div className="inline-flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-full mb-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${status.open ? "bg-(--tertiary)" : "bg-red-600"}`} />
                            <span className={`${poppins.className} text-xs font-semibold ${status.open ? "text-(--tertiary)" : "text-red-700"}`}>
                                {status.open ? "Open now" : "Closed"}
                            </span>
                            </div>
                            <p className={`${poppins.className} text-2xl 2xl:text-3xl font-semibold text-(--tertiary)`}>{status.text}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <div className="rounded-2xl p-3 bg-gray-50 border border-gray-200">
                            <p className={`${inter.className} text-xs text-gray-500`}>Morning</p>
                            <p className={`${poppins.className} text-sm font-semibold`}>{todayschedule?.morning_open} – {todayschedule?.morning_close}</p>
                            </div>
                            <div className="rounded-2xl p-3 bg-gray-50 border border-gray-200">
                            <p className={`${inter.className} text-xs text-gray-500`}>Afternoon</p>
                            <p className={`${poppins.className} text-sm font-semibold`}>{todayschedule?.evening_open} – {todayschedule?.evening_close}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )}
            </Template>
        </div>
    );
}