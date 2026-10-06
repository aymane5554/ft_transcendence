'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb";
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
import { IoMdPhotos } from "react-icons/io";
import { IoSend } from "react-icons/io5";
import { moroccoRegions } from "@/tools/regions"
import { UsresPharmaciesProductPageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown";
import { motion, AnimatePresence } from "framer-motion";

export default function AnalyticsDashboard() {
    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <DashTile title="Analitycs" desc="Track users, pharmacies, and products in real time" />
            <div className="mx-5 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FiUser className="w-6 h-6 shrink-0 text-gray-600 bg-gray-300 rounded-4xl p-0.5" />
                        <p className="font-bold text-gray-500">Total users</p>
                    </div>
                    <p className="font-extrabold text-2xl break-all mt-auto pt-3">12 Users</p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FaStaffSnake className="w-6 h-6 shrink-0 text-green-800 bg-green-200 rounded-4xl p-0.5" />
                        <p className="font-bold text-green-600">Total pharmacies</p>
                    </div>
                    <p className="font-extrabold text-2xl break-all mt-auto pt-3">12 Pharmacies</p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FiUser className="w-6 h-6 shrink-0 text-gray-600 bg-gray-400 rounded-4xl p-0.5" />
                        <p className="font-bold text-gray-700">users registered this month</p>
                    </div>
                    <p className="font-extrabold text-2xl break-all mt-auto pt-3">12 Users</p>
                </div>
                <div className="border shadow-sm border-gray-300 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center gap-2">
                        <FaStaffSnake className="w-6 h-6 shrink-0 text-green-800 bg-green-400 rounded-4xl p-0.5" />
                        <p className="font-bold text-green-800">Pharmacies created this month</p>
                    </div>
                    <p className="font-extrabold text-2xl break-all mt-auto pt-3">12 Pharmacies</p>
                </div>
            </div>
        </div>
    )
}