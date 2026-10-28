'use client'

import DashTile from "@/components/DashTitle"
import { useEffect, useState } from 'react'
import '@/app/globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import "react-datepicker/dist/react-datepicker.css"
import { HiOutlineClock } from "react-icons/hi2";
import { FaCheck } from "react-icons/fa";
import { FiUser } from "react-icons/fi";
import { MdOutlineCalendarMonth } from "react-icons/md";
import { socket } from "@/tools/socket"
import { SimpleBarChart, AnalyticsPie, HorizontalBar } from "@/components/charts";
import { GrAnalytics } from "react-icons/gr";
import { PiRankingBold } from "react-icons/pi";
import DropDown from "@/components/Dropdown"
import { moroccoRegions } from "@/tools/regions"
import { useRouter } from 'next/navigation'
import { FaChartSimple } from "react-icons/fa6";
import AnalyticsSkeleton from "@/components/skeletons";

interface GraphStatsInterface {
    listedProductsStats: { label: string, total: number }
}

interface FullStatsInterface {
    totalUsers: number,
    usersThisMonth: number,
    totalAcceptedPharmacies: number,
    totalPendingPharmacies: number,
    totalSuperadmins: number,
    totalAdmins: number,
    totalClients: number,
    totalPharmacies: number,
    listedProductsStats: GraphStatsInterface[],
    regions: GraphStatsInterface[],
    cities: GraphStatsInterface[]
}

interface CityStats {
    cities: GraphStatsInterface[]
}

interface ListedProductsStats {
    listedProductsStats: GraphStatsInterface[]
}

export default function AnalyticsDashboard() {
    const router = useRouter()

    const [stats, setStats] = useState<FullStatsInterface | null>(null)

    const [pageLoading, setPageLoading] = useState<boolean>(true)

    const [productsStats, setProductsStats] = useState<GraphStatsInterface[]>([])
    const [periodLabel, setPeriodLabel] = useState<'year' | 'month' | 'week'>('year')
    const [inStock, setInStock] = useState<boolean>(true)
    const [topRegions, setTopRegions] = useState<GraphStatsInterface[]>([])
    const [cities, setCities] = useState<GraphStatsInterface[]>([])

    const [region, setRegion] = useState<string>('Tanger-Tetouan-Al Hoceima')
    
    async function export_csv()
    {
        try{
            const res = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/analytics/export`, { credentials: 'include'});

            if (!res.ok)
           {
               set_toast("Failed to Export Data", 0);
                return ;
           }
           
           const file = await res.blob();
           const url = window.URL.createObjectURL(file);
           
           const link = document.createElement('a');
           link.href = url;
           link.download = 'analytics.csv';
           link.click();
           
           link.remove();
           window.URL.revokeObjectURL(url);
        }catch (err: any)
        {
            set_toast("Failed to Export Data", 0);
        }
    }
    
    function onException(error: any) { set_toast(error, 0) }
    
    function onError(error: any) {
        console.log(error)
        set_toast(error.message, 0)
        router.push('/login-admin')
    }
    
    async function onDisconnect(reason: any) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
        if (!response.ok)
            router.push('/login-admin')
        else
            socket.connect()
    }

    function getPeriodStockStats(getPeriodStockStatsPeriod: 'year' | 'month' | 'week', getPeriodStockStatsInStock: boolean) {
        socket.emit('period-stock-analytics', { period: getPeriodStockStatsPeriod, inStock: getPeriodStockStatsInStock },
            (data: ListedProductsStats) => {
                setProductsStats(data.listedProductsStats)
            }
        )
    }

    function getCitiesStats(getCitiesStatsRegion: string) {
        socket.emit('cities-analytics', { region: getCitiesStatsRegion },
            (data: CityStats) => {
                setCities(data.cities)
            }
        )
    }

    function onStats(data: FullStatsInterface) {
        setStats(data)
        setProductsStats(data.listedProductsStats)
        setTopRegions(data.regions)
        setCities(data.cities)
        setInStock(true)
        setPeriodLabel('year')
        setRegion('Tanger-Tetouan-Al Hoceima')
    }
    
    function getStats() {
        socket.emit('analytics',
            (data: FullStatsInterface) => {
                setStats(data)
                setProductsStats(data.listedProductsStats)
                setTopRegions(data.regions)
                setCities(data.cities)
                setPageLoading(false)
            }
        )
    }
    
    useEffect(() => {
        async function connectionInit() {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                if (!response.ok) {
                    router.push('/login-admin')
                    return
                }
                socket.on('connect', getStats)
                socket.on('data', onStats)
                socket.on('exception', onException)
                socket.on('connect_error', onError)
                socket.on('disconnect', onDisconnect)
                socket.connect()
            } catch {}
        }
        connectionInit()
        
        return () => {
            socket.off('connect')
            socket.off('data')
            socket.off('exception')
            socket.off('connect_error')
            socket.off('disconnect')
            socket.disconnect()
        }
    }, [])

    useEffect(() => {
        getCitiesStats(region)
    }, [region])

    if (pageLoading)
        return <AnalyticsSkeleton />

    return (
        <div className={`w-full min-h-screen bg-[#F8F9FA] pb-8 ${inter.className}`}>
            <DashTile title="Analytics" desc="Track users, pharmacies, and products in real time" />
            <div className="flex items-center justify-end mx-5 my-5">
                <button className="bg-white border border-gray-500 hover:opacity-80 px-5 py-1.5 rounded-xl text-sm text-gray-500 cursor-pointer "
                onClick={() => export_csv()}>Export CSV</button>
            </div>
            <div className="mx-5 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="border-2 shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <p className={`${inter.className}`}>Total users</p>
                        <FiUser className="w-8 h-8 shrink-0 text-green-700 rounded-lg p-2 bg-green-100" />
                    </div>
                    <div className="flex items-center mt-auto pt-5 gap-1">
                        <p className="font-extrabold text-4xl break-all">
                            { stats ? stats.totalUsers.toString() : '—' }
                        </p>
                        <p className="pt-3">Users</p>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <p className={`${inter.className}`}>Pharmacies accepted</p>
                        <FaCheck className="w-8 h-8 shrink-0 text-green-700 rounded-lg p-2 bg-green-100" />
                    </div>
                    <div className="flex items-center mt-auto pt-5 gap-1">
                        <p className="font-extrabold text-4xl break-all">
                            { stats ? stats.totalAcceptedPharmacies.toString() : '—' }
                        </p>
                        <p className="pt-3">Pharmacies</p>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <p className={`${inter.className}`}>Pharmacies pending</p>
                        <HiOutlineClock className="w-8 h-8 shrink-0 text-green-700 rounded-lg p-2 bg-green-100" />
                    </div>
                    <div className="flex items-center mt-auto pt-5 gap-1">
                        <p className="font-extrabold text-4xl break-all">
                            { stats ? stats.totalPendingPharmacies.toString() : '—' }
                        </p>
                        <p className="pt-3">Pharmacies</p>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <p className={`${inter.className}`}>Users this month</p>
                        <MdOutlineCalendarMonth className="w-8 h-8 shrink-0 text-green-700 rounded-lg p-2 bg-green-100" />
                    </div>
                    <div className="flex items-center mt-auto pt-5 gap-1">
                        <p className="font-extrabold text-4xl break-all">
                            { stats ? stats.usersThisMonth.toString() : '—' }
                        </p>
                        <p className="pt-3">Users</p>
                    </div>
                </div>
            </div>
            {stats && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5 mx-5">
                        {productsStats && (
                            <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 lg:col-span-2 bg-white">
                                <div className="flex flex-wrap items-center justify-between gap-3 w-full mb-5">
                                    <div className="flex items-center gap-2">
                                        <FaChartSimple className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                        <p className={`text-xl lg:text-xl ${poppins.className}`}>Listed products added</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                            <button
                                                type="button"
                                                disabled={inStock}
                                                onClick={() => {
                                                    setInStock(true)
                                                    getPeriodStockStats(periodLabel, true,)
                                                }}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                    inStock ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                                }`}
                                            >
                                                In stock
                                            </button>
                                            <button
                                                type="button"
                                                disabled={!inStock}
                                                onClick={() => {
                                                    setInStock(false)
                                                    getPeriodStockStats(periodLabel, false)
                                                }}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                    !inStock ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                                }`}
                                            >
                                                Out of stock
                                            </button>
                                        </div>
                                        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                            <button
                                                type="button"
                                                disabled={periodLabel === 'week'}
                                                onClick={() => {
                                                    setPeriodLabel('week')
                                                    getPeriodStockStats('week', inStock)
                                                }}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                    periodLabel === 'week' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                                }`}
                                            >
                                                Week
                                            </button>
                                            <button
                                                type="button"
                                                disabled={periodLabel === 'month'}
                                                onClick={() => {
                                                    setPeriodLabel('month')
                                                    getPeriodStockStats('month', inStock)
                                                }}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                    periodLabel === 'month' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                                }`}
                                            >
                                                Month
                                            </button>
                                            <button
                                                type="button"
                                                disabled={periodLabel === 'year'}
                                                onClick={() => {
                                                    setPeriodLabel('year')
                                                    getPeriodStockStats('year', inStock)
                                                }}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                    periodLabel === 'year' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                                }`}
                                            >
                                                Year
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-auto w-full">
                                    <SimpleBarChart periodStats={productsStats} />
                                </div>
                            </div>
                        )}
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center gap-2 self-start mb-5">
                                <GrAnalytics className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                <p className={`text-xl lg:text-xl ${poppins.className}`}>User roles</p>
                            </div>
                            <AnalyticsPie superadmins={stats.totalSuperadmins} admins={stats.totalAdmins} pharmacies={stats.totalPharmacies} clients={stats.totalClients} />
                            <div className="self-start w-full">
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-[#bfc1c7] w-3 h-3 rounded-4xl"></div>
                                        <p>Clients</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold">{stats.totalClients}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-[#059669] w-3 h-3 rounded-4xl"></div>
                                        <p>Pharmacies</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold">{stats.totalPharmacies}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-[#81f5b9] w-3 h-3 rounded-4xl"></div>
                                        <p>Admins</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold">{stats.totalAdmins}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-[#064E3B] w-3 h-3 rounded-4xl"></div>
                                        <p>Superadmins</p>
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold">{stats.totalSuperadmins}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 mx-5">
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center gap-2 self-start mb-5 w-full">
                                <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                <p className={`text-xl lg:text-xl ${poppins.className}`}>Regions with the most pharmacies</p>
                            </div>
                            <div className="mt-auto w-full">
                                <HorizontalBar periodStats={topRegions} />
                            </div>
                        </div>
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex flex-wrap items-center gap-2 justify-between w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Number of pharmacies by city</p>
                                </div>
                                <div className="w-70 shrink-0">
                                    <DropDown
                                        option={Array.from(moroccoRegions.keys())}
                                        selected={region}
                                        setSelected={setRegion}
                                        className="w-full flex items-center justify-between border border-gray-300 rounded-xl px-4 py-1.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                    />
                                </div>
                            </div>
                            <div className="mt-auto w-full">
                                <HorizontalBar periodStats={cities} />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
