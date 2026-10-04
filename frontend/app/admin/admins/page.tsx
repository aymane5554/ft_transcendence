'use client'

import DashTile from "../../../components/DashTitle"
import { useEffect, useState } from 'react'
import { FaCircleNotch } from "react-icons/fa"
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import "react-datepicker/dist/react-datepicker.css"
import { FiUser, FiMail, FiPhone, FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { FaArrowRightLong } from "react-icons/fa6";
import { TbTrash } from "react-icons/tb";
import { MdSystemUpdateAlt } from "react-icons/md";
import { MdOutlinePersonAddAlt1 } from "react-icons/md";
import { moroccoRegions } from "@/tools/regions"
import DropDown from "@/components/Dropdown"
import { setToast } from "@/tools/toast";
import { AdminsPageSkeleton } from "@/components/skeletons";
import { useRouter } from 'next/navigation'

interface Admins {
    user_id: string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin'
}

export default function AdminsDashboard() {

    const router = useRouter()

    const [admins, setAdmins] = useState<Admins[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [emailFilled, setEmailFilled] = useState<boolean>(false)
    const [addAdminOpen, setAddAdminOpen] = useState<boolean>(false)
    const [adminDelete, setAdminDelete] = useState<Admins | null>(null)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    
    const [updatedEmailLoading, setUpdatedEmailLoading] = useState<boolean>(false)
    const [updatedEmail, setUpdatedEmail] = useState<string>('')
    const [updatedEmailPassword, setUpdatedEmailPassword] = useState<string>('')
    const [showUpdatedEmailPassword, setShowUpdatedEmailPassword] = useState(false);

    const [changePasswordLoading, setChangePasswordLoading] = useState<boolean>(false)
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const [addAdminLoading, setAddAdminLoading] = useState<boolean>(false)
    const [firstName, setFirstname] = useState<string>('')
    const [lastName, setLastname] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [role, setRole] = useState<string>('')
    const [phone_number, setPhonenumber] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])
    
    const [requestUserRole, setRequestUserRole] = useState<'admin' | 'superadmin'>('admin')

    useEffect(() => {
        setCities(moroccoRegions.get(region)!)
    }, [region])

    useEffect(() => {
        setCity(cities[0])
    }, [cities])

    useEffect(() => {
        async function verifyToken() {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                const data = await response.json()
                if (!response.ok) {
                    router.push('/login-admin')
                    return false
                }
                setRequestUserRole(data.role)
                fetchAdmins()
                return true
            } catch {}
        }
        verifyToken()
    }, [])

    async function fetchAdmins() {
        try {
            setTableLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/admins`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok){
                setToast(data.message, 0)
                return
            }
            setAdmins(data.admins)
        } catch(error) {
            console.log(error)
        } finally {
            setTableLoading(false)
            setPageLoading(false)
        }
    }

    async function deleteAdmin(admin: Admins) {
        try {
            setDeleteLoading(true)
            const params = new URLSearchParams()
            params.append('id', admin.user_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/delete-admin?${params.toString()}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            await fetchAdmins()
        } catch(error) {

        } finally {
            setDeleteLoading(false)
        }
    }

    async function updateEmail() {
        try {
            setUpdatedEmailLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/update-admin-password`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ updatedEmail, updatedEmailPassword })
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            setToast(data.message, 1)
            setEmailFilled(false)
        } catch(error) {

        } finally {
            setUpdatedEmailLoading(false)
        }
    }

    async function changePassword() {
        try {
            setChangePasswordLoading(true)
            if (newPassword === confirmPassword) {
                setToast("passwords don't match", 0)
                return
            }
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/update-admin-password`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ currentPassword, newPassword })
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            setToast(data.message, 1)
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        } catch(error) {

        } finally {
            setChangePasswordLoading(false)
        }
    }

    async function addAdmin() {
        try {
            setAddAdminLoading(true)
            console.log('FIRST NAME', firstName)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/add-admin`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ firstName, lastName, phone_number, email, role, password, region, city })
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            setToast(data.message, 1)
            setAddAdminOpen(false)
            await fetchAdmins()
            return
        } catch(error) {

        } finally {
            setAddAdminLoading(false)
        }
    }

    if (pageLoading)
        return <AdminsPageSkeleton />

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
                                className="bg-white rounded-4xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col"
                                onClick={(e) => e.stopPropagation()}>
                                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Add Admin</h2>
                                    <button onClick={() => setAddAdminOpen(false)} className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer">
                                        x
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
                                                    onChange={(e) => setFirstname(e.target.value)}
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
                                                    onChange={(e) => setLastname(e.target.value)}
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
                                            onChange={(e) => setPhonenumber(e.target.value)}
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
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex gap-3 w-full">
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>Region</label>
                                            <DropDown option={Array.from(moroccoRegions.keys())} selected={region} setSelected={setRegion} />
                                        </div>
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>city</label>
                                            <DropDown option={cities} selected={city} setSelected={setCity} />
                                        </div>
                                    </div>
                                    {/* Role */}
                                    <p className="text-sm font-bold text-gray-500">Role</p>
                                    <div className="flex items-center justify-center bg-gray-100 rounded-xl p-1 w-full">
                                        <button
                                            type="button"
                                            onClick={() => setRole('admin')}
                                            className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                            role === 'admin' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                                            }`}
                                        >
                                            Admin
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRole('superadmin')}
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
                                            type={ !showPassword ? "password" : "text" }
                                            placeholder='••••••••'
                                            onChange={(e) => {setPassword(e.target.value)}}
                                        />
                                        <button
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                        >
                                            {showPassword ? (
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
                                        onClick={addAdmin}
                                        disabled={addAdminLoading}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-sm text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                                    >
                                        Add Admin
                                        {!addAdminLoading ? <MdOutlinePersonAddAlt1 className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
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
                            className="bg-white rounded-4xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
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
                <div className="bg-gray-100 rounded-4xl border border-gray-200 shadow-sm flex flex-col max-h-175 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Admins</h2>
                    </div>
                    <div className="relative flex-1 overflow-x-auto">
                        <table className={`w-full transition-all duration-200 ${pageLoading ? 'blur-sm' : ''}`}>
                            <tbody className={`${tableLoading ? 'blur' : ''}`}>
                                { admins.length > 0 ?
                                    admins.map((admin) => (
                                        <tr key={admin.user_id}>
                                            <td className="px-6 py-3 text-left">
                                                <p className="text-sm font-medium text-gray-900">{admin.first_name} {admin.last_name}</p>
                                            </td>
                                            <td className="px-6 py-3 text-left">
                                                <p className="text-xs text-gray-500">{admin.email}</p>
                                            </td>
                                            <td className="px-6 py-3 text-left">
                                                <p className="text-xs text-gray-500">{admin.phone}</p>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                {
                                                    admin.role === 'superadmin' ?
                                                        <p className="text-xs font-bold text-blue-500">{admin.role}</p>
                                                    :
                                                        <p className="text-xs font-bold text-red-500">{admin.role}</p>
                                                }
                                            </td>
                                            {
                                                requestUserRole === 'superadmin' ?
                                                    <td className="text-center px-2">
                                                        <button onClick={(e) => { e.stopPropagation(); setAdminDelete(admin) }} className="cursor-pointer text-gray-500">
                                                            <TbTrash className="w-5 h-5"/>
                                                        </button>
                                                    </td>
                                                    :
                                                    <></>
                                            }
                                        </tr>
                                    ))
                                :
                                    <tr>
                                        <td colSpan={7} className="h-30 text-center align-middle text-gray-600">
                                            No Admins found
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                        {tableLoading && (
                            <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                                <FaCircleNotch className="animate-spin text-black" size={24} />
                            </div>
                        )}
                    </div>
                    {
                        requestUserRole === 'superadmin' ?
                            <button className="w-full text-2xl bg-gray-100 py-2 hover:bg-gray-200 cursor-pointer shrink-0" onClick={() => setAddAdminOpen(true)}>
                                +
                            </button>
                            :
                            <></>
                    }
                </div>
                <div className="flex flex-col gap-6">
                    <div className="bg-gray-100 rounded-4xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Update Email</h2>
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
                                                placeholder='name@example.com'
                                                onChange={(e) => setUpdatedEmail(e.target.value)}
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
                                                type={!showUpdatedEmailPassword ? "password" : "text"}
                                                placeholder='••••••••'
                                                onChange={(e) => setUpdatedEmailPassword(e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowUpdatedEmailPassword(!showUpdatedEmailPassword)}
                                                className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                            >
                                                {showUpdatedEmailPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                        onClick={() => {setEmailFilled(false)}}
                                        className="flex items-center justify-center gap-2 px-5 py-2 text-black font-bold hover:bg-gray-200 rounded-lg cursor-pointer">
                                            Back
                                        </button>
                                        <button
                                            onClick={updateEmail}
                                            disabled={updatedEmailLoading}
                                            className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                            Update
                                            {!updatedEmailLoading ? <MdSystemUpdateAlt className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                        </button>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                    <div className="bg-gray-100 rounded-4xl border border-gray-200 shadow-sm">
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
                                        value={currentPassword}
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
                                        value={newPassword}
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
                                        value={confirmPassword}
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
                                <button
                                    onClick={changePassword}
                                    disabled={changePasswordLoading}
                                    className="flex items-center justify-center gap-2 px-5 py-2 text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg cursor-pointer">
                                    Update
                                    {!changePasswordLoading ? <MdSystemUpdateAlt className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}