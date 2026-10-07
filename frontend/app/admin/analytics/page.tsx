'use client'

import DashTile from "../../../components/DashTitle"
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import DatePicker from "react-datepicker"
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from "react-icons/hi2";
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { FiUser, FiMail, FiPhone, FiMapPin, FiCalendar } from "react-icons/fi";
import { FaStaffSnake } from "react-icons/fa6"
import { IoMdPhotos } from "react-icons/io"
import { IoSend } from "react-icons/io5"
import { motion, AnimatePresence } from "framer-motion"
import { socket } from "@/tools/socket"

interface Stats {
    totalUsers: number,
    usersThisMonth: number,
    totalAcceptedPharmacies: number,
    totalPendingPharmacies: number,
    totalSuperadmins: number,
    totalAdmins: number,
    totalClients: number,
    totalPharmacies: number
}

export default function AnalyticsDashboard() {

    const [stats, setStats] = useState<Stats | null>(null)

    useEffect(() => {
        function onConnect() {
            socket.emit('analytics', (data: any) => {
                setStats(data)
            })
        }
        function onStats(data:any) {
            setStats(data)
        }
        socket.on('connect', onConnect)
        socket.on('data', onStats)
        socket.connect()
        return () => {
            socket.off('connect', onConnect)
            socket.disconnect()
        }
    }, [])

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <DashTile title="Analytics" desc="Track users, pharmacies, and products in real time" />
            <div className="mx-5 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FiUser className="w-6 h-6 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                        <p className="font-bold">Total users</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalUsers.toString() + ' Users' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FaCheck className="w-6 h-6 shrink-0 text-green-800 rounded-4xl p-0.5" />
                        <p className="font-bold">pharmacies accepted</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalAcceptedPharmacies.toString() + ' Pharmacies' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <HiOutlineClock className="w-6 h-6 shrink-0 text-orange-500 rounded-4xl p-0.5" />
                        <p className="font-bold">Pharmacies pending</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.totalPendingPharmacies.toString() + ' Pharmacies' : '—' }
                    </p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FiUser className="w-6 h-6 shrink-0 text-gray-600 rounded-4xl p-0.5" />
                        <p className="font-bold">Users this month</p>
                    </div>
                    <p className="font-extrabold text-xl break-all mt-auto pt-3">
                        { stats ? stats.usersThisMonth.toString() + ' Users' : '—' }
                    </p>
                </div>
            </div>
        </div>
    )
}