'use client'

import DashTile from "@/components/DashTitle"
import { useEffect, useState } from 'react'
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import { HiOutlineClock } from "react-icons/hi2"
import { FaCheck } from "react-icons/fa"
import { FiUser } from "react-icons/fi"
import { MdOutlineCalendarMonth } from "react-icons/md"
import { IoFilterSharp } from "react-icons/io5"
import { socket } from "@/tools/socket"
import { SimpleBarChart, AnalyticsPie, HorizontalBar } from "@/components/charts"
import { GrAnalytics } from "react-icons/gr"
import { PiRankingBold } from "react-icons/pi"
import { useRouter } from 'next/navigation'
import { FaChartSimple } from "react-icons/fa6"
import AnalyticsSkeleton from "@/components/skeletons"
import UsersFilterGraphModal, { UsersStats } from "./components/UsersFilterGraphModal"
import ProductsFilterGraphModal, { GraphStatsInterface } from "./components/ProductsFilterGraphModal"
import RegionsFilterGraphModal from "./components/RegionsFilterGraphModal"
import CitiesFilterGraphModal from "./components/CitiesFilterGraphModal"

interface GeneralStatsInterface {
    totalUsers: number,
    usersThisMonth: number,
    totalAcceptedPharmacies: number,
    totalPendingPharmacies: number
}

interface FullStatsInterface {
    generalStats: GeneralStatsInterface,
    usersRolesStats: UsersStats,
    listedProductsStats: GraphStatsInterface[],
    regions: GraphStatsInterface[],
    cities: GraphStatsInterface[]
}

interface ExceptionInterface {
    status: string,
    message: string
}

export default function AnalyticsDashboard() {
    const router = useRouter()

    const [stats, setStats] = useState<FullStatsInterface | null>(null)

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    
    const [productsStats, setProductsStats] = useState<GraphStatsInterface[]>([])
    const [productsFilterOpen, setProductsFilterOpen] = useState<boolean>(false)
    const [productsStartDate, setProductsStartDate] = useState<string>('')
    const [productsEndDate, setProductsEndDate] = useState<string>('')
    const [productsVerified, setProductsVerified] = useState<boolean>(true)
    const [productsInStock, setProductsInStock] = useState<boolean>(true)
    
    const [usersStats, setUsersStats] = useState<UsersStats | null>(null)
    const [usersRolesFilterOpen, setUsersRolesFilterOpen] = useState<boolean>(false)
    const [usersRolesStartDate, setUsersRolesStartDate] = useState<string>('')
    const [usersRolesEndDate, setUsersRolesEndDate] = useState<string>('')
    const [usersRolesActive, setUsersRolesActive] = useState<boolean>(true)
    
    const [regionsStats, setRegionsStats] = useState<GraphStatsInterface[]>([])
    const [regionsFilterOpen, setRegionsFilterOpen] = useState<boolean>(false)
    const [regionsStatus, setRegionsStatus] = useState<'accepted' | 'pending'>('accepted')
    const [regionsStartDate, setRegionsStartDate] = useState<string>('')
    const [regionsEndDate, setRegionsEndDate] = useState<string>('')
    
    const [citiesStats, setCitiesStats] = useState<GraphStatsInterface[]>([])
    const [citiesFilterOpen, setCitiesFilterOpen] = useState<boolean>(false)
    const [citiesStatus, setCitiesStatus] = useState<'accepted' | 'pending'>('accepted')
    const [citiesStartDate, setCitiesStartDate] = useState<string>('')
    const [citiesEndDate, setCitiesEndDate] = useState<string>('')
    const [citiesRegion, setCitiesRegion] = useState<string>('Tanger-Tetouan-Al Hoceima')

    async function export_csv() {
        try {
            const toIso = (d: string) => d ? new Date(d).toISOString() : ''
            const filters: Record<string, string> = {
                productsStartDate: toIso(productsStartDate), productsEndDate: toIso(productsEndDate),
                productsVerified: String(productsVerified), productsInStock: String(productsInStock),
                usersRolesStartDate: toIso(usersRolesStartDate), usersRolesEndDate: toIso(usersRolesEndDate),
                usersRolesActive: String(usersRolesActive),
                regionsStartDate: toIso(regionsStartDate), regionsEndDate: toIso(regionsEndDate), regionsStatus,
                citiesStartDate: toIso(citiesStartDate), citiesEndDate: toIso(citiesEndDate), citiesStatus, citiesRegion
            }
            const params = new URLSearchParams()
            for (const [key, value] of Object.entries(filters)) {
                if (value)
                    params.set(key, value)
            }
            const res = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/analytics/export?${params}`, { credentials: 'include'});

            if (!res.ok) {
                const json = await res.json().catch(() => null)
                const message = Array.isArray(json?.message) ? json.message[0] : json?.message
                set_toast(message ?? "Failed to Export Data", 0);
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
        } catch {
            set_toast("Failed to Export Data", 0);
        }
    }

    function onException(error: ExceptionInterface) { set_toast(error.message, 0) }

    async function onDisconnect() { router.push('/login-admin') }

    function onError(error: Error) {
        set_toast(error.message, 0)
        router.push('/login-admin')
    }

    function onStats(data: FullStatsInterface) {
        setStats(data)

        setProductsStats(data.listedProductsStats)
        setProductsStartDate('')
        setProductsEndDate('')
        setProductsVerified(true)
        setProductsInStock(true)

        setUsersStats(data.usersRolesStats)
        setUsersRolesStartDate('')
        setUsersRolesEndDate('')
        setUsersRolesActive(true)

        setRegionsStats(data.regions)
        setRegionsStatus('accepted')
        setRegionsStartDate('')
        setRegionsEndDate('')
        
        setCitiesStats(data.cities)
        setCitiesStatus('accepted')
        setCitiesStartDate('')
        setCitiesEndDate('')
        setCitiesRegion('Tanger-Tetouan-Al Hoceima')
    }

    function getStats() {
        socket.emit('analytics',
            (data: FullStatsInterface) => {
                onStats(data)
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
            } catch {
                set_toast('Something went wrong', 0)
                router.push('/login-admin')
            }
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

    if (pageLoading)
        return <AnalyticsSkeleton />

    return (
        <div className={`w-full min-h-screen bg-[#F8F9FA] pb-8 ${inter.className}`}>
            <ProductsFilterGraphModal
                productsFilterOpen={productsFilterOpen}
                setProductsFilterOpen={setProductsFilterOpen}
                setProductsStats={setProductsStats}
                productsStartDate={productsStartDate}
                setProductsStartDate={setProductsStartDate}
                productsEndDate={productsEndDate}
                setProductsEndDate={setProductsEndDate}
                productsVerified={productsVerified}
                setProductsVerified={setProductsVerified}
                productsInStock={productsInStock}
                setProductsInStock={setProductsInStock}
            />
            <UsersFilterGraphModal
                usersRolesFilterOpen={usersRolesFilterOpen}
                setUsersRolesFilterOpen={setUsersRolesFilterOpen}
                setUsersStats={setUsersStats}
                usersRolesStartDate={usersRolesStartDate}
                setUsersRolesStartDate={setUsersRolesStartDate}
                usersRolesEndDate={usersRolesEndDate}
                setUsersRolesEndDate={setUsersRolesEndDate}
                usersRolesActive={usersRolesActive}
                setUsersRolesActive={setUsersRolesActive}
            />
            <RegionsFilterGraphModal
                regionsFilterOpen={regionsFilterOpen}
                setRegionsFilterOpen={setRegionsFilterOpen}
                setRegionsStats={setRegionsStats}
                regionsStatus={regionsStatus}
                setRegionsStatus={setRegionsStatus}
                regionsStartDate={regionsStartDate}
                setRegionsStartDate={setRegionsStartDate}
                regionsEndDate={regionsEndDate}
                setRegionsEndDate={setRegionsEndDate}
            />
            <CitiesFilterGraphModal
                citiesFilterOpen={citiesFilterOpen}
                setCitiesFilterOpen={setCitiesFilterOpen}
                setCitiesStats={setCitiesStats}
                citiesStatus={citiesStatus}
                setCitiesStatus={setCitiesStatus}
                citiesRegion={citiesRegion}
                setCitiesRegion={setCitiesRegion}
                citiesStartDate={citiesStartDate}
                setCitiesStartDate={setCitiesStartDate}
                citiesEndDate={citiesEndDate}
                setCitiesEndDate={setCitiesEndDate}
            />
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
                            { stats ? stats.generalStats.totalUsers.toString() : '—' }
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
                            { stats ? stats.generalStats.totalAcceptedPharmacies.toString() : '—' }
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
                            { stats ? stats.generalStats.totalPendingPharmacies.toString() : '—' }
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
                            { stats ? stats.generalStats.usersThisMonth.toString() : '—' }
                        </p>
                        <p className="pt-3">Users</p>
                    </div>
                </div>
            </div>
            {stats && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5 mx-5">
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 lg:col-span-2 bg-white">
                            <div className="flex items-center justify-between gap-3 w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <FaChartSimple className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Listed products added</p>
                                </div>
                                <button
                                    onClick={() => setProductsFilterOpen(true)}
                                    className="flex items-center justify-center h-10 w-10 shrink-0 rounded-xl bg-white text-gray-500 hover:bg-gray-100 cursor-pointer"
                                >
                                    <IoFilterSharp size={18} />
                                </button>
                            </div>
                            {
                                productsStats && (
                                    <div className="mt-auto w-full">
                                        <SimpleBarChart periodStats={productsStats} />
                                    </div>
                                )
                            }
                        </div>
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center justify-between gap-2 w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <GrAnalytics className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>User roles</p>
                                </div>
                                <button
                                    onClick={() => setUsersRolesFilterOpen(true)}
                                    className="flex items-center justify-center h-10 w-10 shrink-0 rounded-xl bg-white text-gray-500 hover:bg-gray-100 cursor-pointer"
                                >
                                    <IoFilterSharp size={18} />
                                </button>
                            </div>
                            {
                                usersStats && (
                                    <>
                                        <AnalyticsPie
                                            superadmins={usersStats.superadmins}
                                            admins={usersStats.admins}
                                            pharmacies={usersStats.pharmacies}
                                            clients={usersStats.clients}
                                        />
                                        <div className="self-start w-full">
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-[#bfc1c7] w-3 h-3 rounded-4xl"></div>
                                                    <p>Clients</p>
                                                </div>
                                                <div>
                                                    <p className="text-xl font-bold">{usersStats.clients}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-[#059669] w-3 h-3 rounded-4xl"></div>
                                                    <p>Pharmacies</p>
                                                </div>
                                                <div>
                                                    <p className="text-xl font-bold">{usersStats.pharmacies}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-[#81f5b9] w-3 h-3 rounded-4xl"></div>
                                                    <p>Admins</p>
                                                </div>
                                                <div>
                                                    <p className="text-xl font-bold">{usersStats.admins}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-[#064E3B] w-3 h-3 rounded-4xl"></div>
                                                    <p>Superadmins</p>
                                                </div>
                                                <div>
                                                    <p className="text-xl font-bold">{usersStats.superadmins}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )
                            }
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 mx-5">
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center justify-between gap-2 mb-5 w-full">
                                <div className="flex items-center gap-2">
                                    <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Regions with the most pharmacies</p>
                                </div>
                                <button
                                    onClick={() => setRegionsFilterOpen(true)}
                                    className="flex items-center justify-center h-10 w-10 shrink-0 rounded-xl bg-white text-gray-500 hover:bg-gray-100 cursor-pointer"
                                >
                                    <IoFilterSharp size={18} />
                                </button>
                            </div>
                            {
                                regionsStats && (
                                    <div className="mt-auto w-full">
                                        <HorizontalBar periodStats={regionsStats} />
                                    </div>
                                )
                            }
                        </div>
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center justify-between gap-2 w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Number of pharmacies by city</p>
                                </div>
                                <button
                                    onClick={() => setCitiesFilterOpen(true)}
                                    className="flex items-center justify-center h-10 w-10 shrink-0 rounded-xl bg-white text-gray-500 hover:bg-gray-100 cursor-pointer"
                                >
                                    <IoFilterSharp size={18} />
                                </button>
                            </div>
                            {
                                citiesStats && (
                                    <div className="mt-auto w-full">
                                        <HorizontalBar periodStats={citiesStats} />
                                    </div>
                                )
                            }
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
