'use client'

import DashTile from "@/components/DashTitle"
import { useEffect, useState } from 'react'
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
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
import UsersFilterGraphModal from "./components/UsersFilterGraphModal"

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

interface RegionsStats {
    regions: GraphStatsInterface[]
}

interface UsersStats {
    superAdmins: number,
    admins: number,
    pharmacies: number,
    clients: number
}

interface ListedProductsStats {
    listedProductsStats: GraphStatsInterface[]
}

interface ExceptionInterface {
    status: string,
    message: string
}

export default function AnalyticsDashboard() {
    const router = useRouter()

    const [stats, setStats] = useState<FullStatsInterface | null>(null)

    const [pageLoading, setPageLoading] = useState<boolean>(true)

    const [periodLabel, setPeriodLabel] = useState<'year' | 'month' | 'week' | ''>('year')
    
    
    const [productsStats, setProductsStats] = useState<GraphStatsInterface[]>([])
    const [productsFilterOpen, setProductsFilterOpen] = useState<boolean>(false)
    const [productsStartDate, setProductsStartDate] = useState<string>('')
    const [productsEndDate, setProductsEndDate] = useState<string>('')
    const [productsVerified, setProductsVerified] = useState<string>('yes')
    const [productsInStock, setProductsInStock] = useState<string>('yes')
    
    const [usersStats, setUsersStats] = useState<UsersStats | null>(null)
    const [usersRolesFilterOpen, setUsersRolesFilterOpen] = useState<boolean>(false)
    const [usersRolesStartDate, setUsersRolesStartDate] = useState<string>('')
    const [usersRolesEndDate, setUsersRolesEndDate] = useState<string>('')
    const [usersRolesActive, setUsersRolesActive] = useState<string>('yes')
    
    const [regionsStats, setRegionsStats] = useState<GraphStatsInterface[]>([])
    const [regionsFilterOpen, setRegionsFilterOpen] = useState<boolean>(false)
    const [regionsStatus, setRegionsStatus] = useState<'accepted' | 'pending'>('accepted')
    const [regionsStartDate, setRegionsStartDate] = useState<string>('')
    const [regionsEndDate, setRegionsEndDate] = useState<string>('')
    
    const [citiesStats, setcitiesStats] = useState<GraphStatsInterface[]>([])
    const [citiesFilterOpen, setCitiesFilterOpen] = useState<boolean>(false)
    const [citiesStatus, setCitiesStatus] = useState<'accepted' | 'pending'>('accepted')
    const [citiesStartDate, setCitiesStartDate] = useState<string>('')
    const [citiesEndDate, setCitiesEndDate] = useState<string>('')
    const [citiesRegion, setCitiesRegion] = useState<string>('Tanger-Tetouan-Al Hoceima')

    async function export_csv() {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/analytics/export`, { credentials: 'include'});

            if (!res.ok) {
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
        } catch (err: any) {
            set_toast("Failed to Export Data", 0);
        }
    }

    function onException(error: ExceptionInterface) { set_toast(error.message, 0) }

    async function onDisconnect() { router.push('/login-admin') }

    function onError(error: Error) {
        set_toast(error.message, 0)
        router.push('/login-admin')
    }

    function getPeriodStockStats(
        getPeriodStockStartDate: string,
        getPeriodStockEndDate: string,
        getPeriodStockVerified: string,
        getPeriodStockInStock: string
    ) {
        socket.emit('period-stock-analytics', {
            inStock: getPeriodStockInStock === 'yes' ? true : false,
            verified: getPeriodStockVerified  === 'yes' ? true : false,
            startDate: getPeriodStockStartDate,
            endDate: getPeriodStockEndDate
        },  (data: ListedProductsStats) => {
                setProductsStats(data.listedProductsStats)
            }
        )
    }

    function getUsersStats (
        usersStatsStartDate: string,
        usersStatsEndDate: string,
        usersStatsActive: string
    ) {
        socket.emit('users-analytics', {
            active: usersStatsActive === 'yes' ? true : false,
            startDate: usersStatsStartDate,
            endDate: usersStatsEndDate
        },  (data: UsersStats) => {

            }
        )
    }

    function getRegionsStats (
        getRegionsStatus: 'accepted' | 'pending',
        getRegionsStartDate: string,
        getRegionsEndDate: string
    ) {
        socket.emit('regions-analytics', { status: getRegionsStatus, startDate: getRegionsStartDate, endDate: getRegionsEndDate },
            (data: RegionsStats) => {

            }
        )
    }

    function getCitiesStats(
        getCitiesRegion: string,
        getCitiesStatus: 'accepted' | 'pending',
        getCitiesStartDate: string,
        getCitiesEndDate: string
    ) {
        socket.emit('cities-analytics', { region: getCitiesRegion, status: getCitiesStatus, startDate: getCitiesStartDate, endDate: getCitiesEndDate },
            (data: CityStats) => {
                
            }
        )
    }

    function onStats(data: FullStatsInterface) {
        setStats(data)

        setProductsFilterOpen(false)
        setProductsStartDate('')
        setProductsEndDate('')
        setProductsVerified('yes')
        setProductsInStock('yes')

        setUsersRolesFilterOpen(false)
        setUsersRolesStartDate('')
        setUsersRolesEndDate('')
        setUsersRolesActive('yes')

        setRegionsFilterOpen(false)
        setRegionsStatus('accepted')
        setRegionsStartDate('')
        setRegionsEndDate('')
        
        setCitiesFilterOpen(false)
        setCitiesStatus('accepted')
        setCitiesStartDate('')
        setCitiesEndDate('')
        setCitiesRegion('Tanger-Tetouan-Al Hoceima')
    }

    function getStats() {
        socket.emit('analytics',
            (data: FullStatsInterface) => {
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
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 lg:col-span-2 bg-white">
                            <div className="flex flex-wrap items-center justify-between gap-3 w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <FaChartSimple className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Listed products added</p>
                                </div>
                            </div>
                            <div className="mt-auto w-full">
                                <SimpleBarChart periodStats={productsStats} />
                            </div>
                        </div>
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex items-center gap-2 self-start mb-5">
                                <GrAnalytics className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                <p className={`text-xl lg:text-xl ${poppins.className}`}>User roles</p>
                            </div>
                            {
                                usersStats && (
                                    <>
                                        <AnalyticsPie
                                            superadmins={usersStats.superAdmins}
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
                                                    <p className="text-xl font-bold">{usersStats.superAdmins}</p>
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
                            <div className="flex items-center gap-2 self-start mb-5 w-full">
                                <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                <p className={`text-xl lg:text-xl ${poppins.className}`}>Regions with the most pharmacies</p>
                            </div>
                            <div className="mt-auto w-full">
                                <HorizontalBar periodStats={regionsStats} />
                            </div>
                        </div>
                        <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 bg-white">
                            <div className="flex flex-wrap items-center gap-2 justify-between w-full mb-5">
                                <div className="flex items-center gap-2">
                                    <PiRankingBold className="w-9 h-7 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                                    <p className={`text-xl lg:text-xl ${poppins.className}`}>Number of pharmacies by city</p>
                                </div>
                            </div>
                            <div className="mt-auto w-full">
                                <HorizontalBar periodStats={citiesStats} />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
