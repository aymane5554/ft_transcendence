'use client'

import DashTile from "../../../components/DashTitle"
import { useEffect, useState } from 'react'
import { FaCircleNotch } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import { HiOutlineClock } from "react-icons/hi2";
import { FaCheck } from "react-icons/fa";
import { FiUser } from "react-icons/fi";
import { MdOutlineCalendarMonth } from "react-icons/md";
import { FaStaffSnake } from "react-icons/fa6"
import { motion } from "framer-motion"
import { socket } from "@/tools/socket"
import { SimpleBarChart, AnalyticsPie } from "@/tools/charts";

interface Stats {
    totalUsers: number,
    usersThisMonth: number,
    totalAcceptedPharmacies: number,
    totalPendingPharmacies: number,
    totalSuperadmins: number,
    totalAdmins: number,
    totalClients: number,
    totalPharmacies: number,
    weekListedProducts: {label: string, count: number},
    monthListedProducts: {label: string, count: number},
    yearListedProducts: {label: string, count: number}
}

export default function AnalyticsDashboard() {

    const [stats, setStats] = useState<Stats | null>(null)
    const [periodStats, setPeriodStats] = useState<{label: string, count: number} | null>(null)

    function onConnect() {
        socket.emit('analytics', (data: any) => { setStats(data) })
    }

    function onStats(data: any) { setStats(data) }

    useEffect(() => {
        socket.on('connect', onConnect)
        socket.on('data', onStats)
        socket.connect()

        return () => {
            socket.off('connect')
            socket.disconnect()
        }
    }, [])

    return (
        <div className={`w-full min-h-screen bg-[#F8F9FA] ${inter.className}`}>
            <DashTile title="Analytics" desc="Track users, pharmacies, and products in real time" />
            <div className="mx-5 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FiUser className="w-6 h-6 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                        <p>Total users</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalUsers.toString() + ' Users' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FaCheck className="w-6 h-6 shrink-0 text-green-600 rounded-4xl p-0.5" />
                        <p>pharmacies accepted</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalAcceptedPharmacies.toString() + ' Pharmacies' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <HiOutlineClock className="w-6 h-6 shrink-0 text-orange-500 rounded-4xl p-0.5" />
                        <p>Pharmacies pending</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalPendingPharmacies.toString() + ' Pharmacies' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <MdOutlineCalendarMonth className="w-6 h-6 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                        <p>Users this month</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.usersThisMonth.toString() + ' Users' : '—' }
                    </p>
                </div>
            </div>
            {/* graph doesnt appear when the fetch fail, needs to be handled */}
            {stats && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5 mx-5">
                    <div className="flex flex-col items-center shadow-sm border-2 border-gray-300 rounded-2xl p-5 lg:col-span-2">
                        <SimpleBarChart />
                        <div className="flex flex-col items-start gap-2 xl:flex-row xl:justify-center xl:gap-5 w-full">
                            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                <button
                                    type="button"
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    all
                                </button>
                                <button
                                    type="button"
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    reimbursable
                                </button>
                                <button
                                    type="button"
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    not reimbursable
                                </button>
                            </div>
                            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                <button
                                    type="button"
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    all
                                </button>
                                <button
                                    type="button"
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    verified
                                </button>
                            </div>
                            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                <button
                                    type="button"
                                    onClick={() => { setPeriodStats(stats.weekListedProducts) }}
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    week
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setPeriodStats(stats.monthListedProducts) }}
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    month
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setPeriodStats(stats.yearListedProducts) }}
                                    className={`${poppins.className} px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer`}
                                >
                                    year
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center items-center shadow-sm border-2 border-gray-300 rounded-2xl">
                        <AnalyticsPie superadmins={stats.totalSuperadmins} admins={stats.totalAdmins} pharmacies={stats.totalPharmacies} clients={stats.totalClients}/>
                    </div>
                </div>
            )}
        </div>
    )
}
