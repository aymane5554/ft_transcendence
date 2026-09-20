'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaTrash } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from "react-icons/hi2";
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiEye } from "react-icons/fi";
import { IoMdPhotos } from "react-icons/io";
import { IoSend } from "react-icons/io5";
import { moroccoRegions } from "@/tools/regions"
import { TablePageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown";
import { motion, AnimatePresence } from "framer-motion";
import { FaArrowRightLong } from "react-icons/fa6";
import { MdAdminPanelSettings } from "react-icons/md"
import { TbTrash } from "react-icons/tb";


export default function AddAdminsDashboard() {

    const [emailFilled, setEmailFilled] = useState(false)
    const [addAdminOpen, setAddAdminOpen] = useState(false)

    return(
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            {addAdminOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">
                    </div>
                </div>
            )}
            <DashTile title="Admins Managment" desc="manage admins, change your password" />
            <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6 px-6">
                <div className="bg-green-50 rounded-4xl border border-gray-200 shadow-sm overflow-y-auto">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Admins</h2>
                    </div>
                        <table className="w-full border-collapse">
                            <tbody className="divide-y divide-gray-100">
                                {[
                                    { id: 1, first_name: "Taoufiq", last_name: "Regragui", email: "taoufiq.regragui@example.com", role: "superadmin" },
                                    { id: 2, first_name: "Imad", last_name: "El Fassi", email: "imad.elfassi@example.com", role: "admin" },
                                    { id: 3, first_name: "Sara", last_name: "Bennani", email: "sara.bennani@example.com", role: "admin" },
                                ].map((admin) => (
                                    <tr key={admin.id}>
                                        <td className="px-6 py-3 text-left">
                                            <p className="text-sm font-medium text-gray-900">{admin.first_name} {admin.last_name}</p>
                                        </td>
                                        <td className="px-6 py-3 text-left">
                                            <p className="text-xs text-gray-500">{admin.email}</p>
                                        </td>
                                        <td className="flex items-center justify-center px-6 py-3 text-center">
                                            {
                                                admin.role === 'superadmin' ?
                                                <>
                                                    <MdAdminPanelSettings className="w-4 h-4 text-blue-500"/>
                                                    <p className="text-xs text-blue-500">{admin.role}</p>
                                                </>
                                                :
                                                <>
                                                    <MdAdminPanelSettings className="w-4 h-4 text-red-500"/>
                                                    <p className="text-xs text-red-500">{admin.role}</p>
                                                </>
                                            }
                                        </td>
                                        <td className="text-center px-2">
                                            <button onClick={ (e) => { e.stopPropagation() } } className="cursor-pointer text-gray-500" >
                                                <TbTrash className="w-5 h-5"/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button className="w-full text-2xl bg-gray-100 py-2 hover:bg-gray-200 cursor-pointer">+</button>
                </div>
                <div className="flex flex-col gap-6">
                    <div className="bg-gray-50 rounded-4xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Change Email</h2>
                        </div>
                        <div className="p-6 flex flex-col gap-4">
                            {!emailFilled ?
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">New Email</label>
                                        <input type="email" className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm" />
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => setEmailFilled(true)}
                                            className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                            Next
                                            <FaArrowRightLong className="w-4 h-4"/>
                                        </button>
                                    </div>
                                </>
                                :
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Enter Password</label>
                                        <input type="email" className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm" />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                        onClick={() => {setEmailFilled(false)}}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-black font-bold hover:bg-gray-200 rounded-lg cursor-pointer">
                                            cancel
                                        </button>
                                        <button className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                            Update
                                            <FaArrowRightLong className="w-4 h-4"/>
                                        </button>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                    <div className="bg-red-50 rounded-4xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Change Password</h2>
                        </div>
                        <div className="p-6 flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                                <input type="password" className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                                <input type="password" className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                                <input type="password" className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm" />
                            </div>
                            <div className="flex justify-end">
                                <button className="px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                    Update Password
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}