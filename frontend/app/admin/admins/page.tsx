'use client'

import DashTile from "../../../components/DashTitle"
import { useEffect, useState } from 'react'
import { FaCircleNotch } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import "react-datepicker/dist/react-datepicker.css"
import { FaX } from "react-icons/fa6";
import { FiUser, FiMail, FiPhone, FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { FaArrowRightLong } from "react-icons/fa6";
import { MdAdminPanelSettings } from "react-icons/md"
import { TbTrash } from "react-icons/tb";
import { MdSystemUpdateAlt } from "react-icons/md";
import { MdOutlinePersonAddAlt1 } from "react-icons/md";

export default function AddAdminsDashboard() {

    const [emailFilled, setEmailFilled] = useState<boolean>(false)
    const [addAdminOpen, setAddAdminOpen] = useState<boolean>(false)
    const [adminDelete, setAdminDelete] = useState<string | null>(null)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [first_name, setfirstname] = useState<string>('')
    const [last_name, setlastname] = useState<string>('')
    const [phone_number, setphonenumber] = useState<string>('')
    const [role, setrole] = useState<string>('')
    const [email, setemail] = useState<string>('')
    const [password, setpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    async function deleteAdmin(id: string) {

    }

    return(
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <AnimatePresence>
                {addAdminOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                            onClick={() => setAddAdminOpen(false)}>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                                onClick={(e) => e.stopPropagation()}>
                                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Add Admin</h2>
                                    <button onClick={() => setAddAdminOpen(false)} className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer">
                                        <FaX className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="p-6 flex flex-col gap-1.5 w-full">
                                    {/* Name */}
                                    <div className="flex gap-3 w-full">
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <label className="text-sm font-bold text-gray-500">First Name</label>
                                            <div className="relative flex items-center">
                                                <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                                <input
                                                    className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700 transition-colors'
                                                    type="text"
                                                    placeholder='John'
                                                    onChange={(e) => setfirstname(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <label className="text-sm font-bold text-gray-500">Last Name</label>
                                            <div className="relative flex items-center">
                                                <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                                <input
                                                    className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700 transition-colors'
                                                    type="text"
                                                    placeholder='Doe'
                                                    onChange={(e) => setlastname(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Phone number */}
                                    <p className="text-sm font-bold text-gray-500">Phone Number</p>
                                    <div className="relative flex items-center">
                                        <FiPhone className="w-5 h-5 text-gray-400 absolute left-3" />
                                        <input
                                            className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700'
                                            type="text"
                                            placeholder='0000000000'
                                            onChange={(e) => setphonenumber(e.target.value)}
                                        />
                                    </div>

                                    {/* Email */}
                                    <p className="text-sm font-bold text-gray-500">Email Address</p>
                                    <div className="relative flex items-center">
                                        <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                        <input
                                            className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700'
                                            type="text"
                                            placeholder='name@example.com'
                                            onChange={(e) => setemail(e.target.value)}
                                        />
                                    </div>

                                    {/* Role */}
                                    <p className="text-sm font-bold text-gray-500">Role</p>
                                    <div className="flex items-center justify-center bg-gray-100 rounded-xl p-1 w-full">
                                        <button
                                            type="button"
                                            onClick={() => setrole('admin')}
                                            className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                            role === 'admin' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                                            }`}
                                        >
                                            Admin
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setrole('superadmin')}
                                            className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                            role === 'superadmin' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                                            }`}
                                        >
                                            Superadmin
                                        </button>
                                    </div>
                                    <p className="text-sm font-bold text-gray-500">Password</p>
                                    <div className="relative flex items-center">
                                        <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                        <input
                                            className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700' 
                                            type={ !showpassword ? "password" : "text" }
                                            placeholder='••••••••'
                                            onChange={(e) => {setpassword(e.target.value)}}
                                        />
                                        <button
                                            onClick={() => setshowpassword(!showpassword)}
                                            className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                        >
                                            {showpassword ? (
                                                <FiEyeOff className="w-5 h-5" />
                                            ) : (
                                                <FiEye className="w-5 h-5" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                                    <button
                                        onClick={() => setAddAdminOpen(false)}
                                        className="px-5 py-2 font-bold text-sm bg-gray-50 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => { /* createAdmin() */ }}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-sm text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                                    >
                                        Add Admin
                                        <MdOutlinePersonAddAlt1 className="w-4 h-4"/>
                                    </button>
                                </div>
                            </motion.div>
                            </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {adminDelete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                        onClick={() => setAdminDelete(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
                            onClick={(e) => {e.stopPropagation()}}
                        >
                            <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                                <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                                <button
                                    onClick={() => setAdminDelete(null)}
                                    className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                                >
                                    x
                                </button>
                            </div>
                            <div className="p-6">
                                <p className="text-sm text-gray-600">
                                    Are you sure you want to delete this admin? This action cannot be undone.
                                </p>
                            </div>
                            <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                                <button
                                    onClick={() => setAdminDelete(null)}
                                    className="px-5 py-2 text-sm font-medium bg-gray-50 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        deleteAdmin(adminDelete)
                                        setAdminDelete(null)
                                    }}
                                    disabled={deleteLoading}
                                    className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                                >
                                    {!deleteLoading ? <TbTrash className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <DashTile title="Admins Managment" desc="manage admins, change your password" />
            <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6 px-6">
                <div className="bg-green-50 rounded-4xl border border-gray-200 shadow-sm flex flex-col max-h-175 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Admins</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full">
                            <tbody>
                                {[
                                    { id: '1', first_name: "Taoufiq", last_name: "Regragui", email: "taoufiq.regragui@example.com", role: "superadmin", phone: '0633333333' },
                                    { id: '2', first_name: "Imad", last_name: "El Fassi", email: "imad.elfassi@example.com", role: "admin", phone: '0633333333' },
                                    { id: '3', first_name: "Sara", last_name: "Bennani", email: "sara.bennani@example.com", role: "admin", phone: '0633333333' },
                                    { id: '4', first_name: "Sara", last_name: "Bennani", email: "sara.bennani@example.com", role: "admin", phone: '0633333333' }
                                ].map((admin) => (
                                    <tr key={admin.id}>
                                        <td className="px-6 py-3 text-left">
                                            <p className="text-sm font-medium text-gray-900">{admin.first_name} {admin.last_name}</p>
                                        </td>
                                        <td className="px-6 py-3 text-left">
                                            <p className="text-xs text-gray-500">{admin.email}</p>
                                        </td>
                                        <td className="px-6 py-3 text-left">
                                            <p className="text-xs text-gray-500">{admin.phone}</p>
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
                                            <button onClick={(e) => { e.stopPropagation(); setAdminDelete(admin.id) }} className="cursor-pointer text-gray-500">
                                                <TbTrash className="w-5 h-5"/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <button className="w-full text-2xl bg-gray-100 py-2 hover:bg-gray-200 cursor-pointer shrink-0" onClick={() => setAddAdminOpen(true)}>+</button>
                </div>
                <div className="flex flex-col gap-6">
                    <div className="bg-gray-100 rounded-4xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Change Email</h2>
                        </div>
                        <div className="p-6 flex flex-col gap-4">
                            {!emailFilled ?
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">New Email</label>
                                        <div className="relative flex items-center">
                                            <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-gray-50 outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                                type={!showCurrentPassword ? "password" : "text"}
                                                placeholder='••••••••'
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                            />
                                        </div>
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
                                        <div className="relative flex items-center">
                                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-gray-50 outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                                type={!showCurrentPassword ? "password" : "text"}
                                                placeholder='••••••••'
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                            >
                                                {showCurrentPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                        onClick={() => {setEmailFilled(false)}}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-black font-bold hover:bg-gray-200 rounded-lg cursor-pointer">
                                            cancel
                                        </button>
                                        <button className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                            Update
                                            <MdSystemUpdateAlt className="w-4 h-4"/>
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
                                <div className="relative flex items-center">
                                    <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                    <input
                                        className='py-3 pr-10 pl-10 text-sm text-black bg-gray-50 outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                        type={!showCurrentPassword ? "password" : "text"}
                                        placeholder='••••••••'
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                    >
                                        {showCurrentPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                                <div className="relative flex items-center">
                                    <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                    <input
                                        className='py-3 pr-10 pl-10 text-sm text-black bg-gray-50 outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                        type={!showNewPassword ? "password" : "text"}
                                        placeholder='••••••••'
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                    >
                                        {showNewPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                                <div className="relative flex items-center">
                                    <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                    <input
                                        className='py-3 pr-10 pl-10 text-sm text-black bg-gray-50 outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                        type={!showConfirmPassword ? "password" : "text"}
                                        placeholder='••••••••'
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                    >
                                        {showConfirmPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                    Update
                                    <MdSystemUpdateAlt className="w-4 h-4"/>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}