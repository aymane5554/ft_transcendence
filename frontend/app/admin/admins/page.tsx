'use client'

import DashTile from "@/components/DashTitle"
import { useEffect, useState } from 'react'
import { FaCircleNotch } from "react-icons/fa"
import { poppins, inter } from "@/tools/fonts"
import { FiUser, FiMail, FiPhone, FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import { motion } from "framer-motion";
import { TbTrash } from "react-icons/tb";
import { MdSystemUpdateAlt } from "react-icons/md";
import { MdOutlinePersonAddAlt1 } from "react-icons/md";
import { moroccoRegions } from "@/tools/regions"
import DropDown from "@/components/Dropdown"
import { set_toast } from "@/utils/toast";
import { AdminsPageSkeleton } from "@/components/skeletons";
import { useRouter } from 'next/navigation'
import Segmentedcontrol from "@/components/Segmentedcontrol";
import { FaX } from "react-icons/fa6";
import { data } from "react-router-dom";

interface AdminsInterface {
    user_id: string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin'
    delete_at: Date | null
}

export interface PayloadInterface {
    user_id : string,
    role: 'admin' | 'superadmin',
    email: string,
    purpose: string,
    first_name: string,
    last_name: string,
    iat: number,
    exp: number
}

export default function AdminsDashboard() {

    const router = useRouter()

    const [admins, setAdmins] = useState<AdminsInterface[]>([])
    
    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [addAdminOpen, setAddAdminOpen] = useState<boolean>(false)
    const [adminDelete, setAdminDelete] = useState<AdminsInterface | null>(null)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    
    const [updateLoading, setUpdateLoading] = useState<boolean>(false)
    const [choice, setChoice] = useState<'email' | 'password'>('email')
    const [selectedRole, setSelectedRole] = useState<string>('all')

    const [updatedEmail, setUpdatedEmail] = useState<string>('')
    const [updatedEmailPassword, setUpdatedEmailPassword] = useState<string>('')
    const [showUpdatedEmailPassword, setShowUpdatedEmailPassword] = useState(false);
    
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
    const [phone_number, setPhonenumber] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    const [googleLogged, setGoogleLogged] = useState<boolean>(false)

    const [requestUser, setRequestUser] = useState<PayloadInterface>()

    useEffect(() => {
        setCities(moroccoRegions.get(region)!)
    }, [region])

    useEffect(() => {
        setCity(cities[0])
    }, [cities])

    useEffect(() => {
        async function verifyToken() {
            try {
                const firstResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                const firstData = await firstResponse.json()
                if (!firstResponse.ok) {
                    set_toast(firstData.message ?? "Something went wrong", 0)
                    router.push('/login-admin')
                    return false
                }
                setRequestUser(firstData.requestUser)
                const secondResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/check-google-logged`, { credentials: 'include' })
                const secondData = await secondResponse.json()
                if (!secondResponse.ok) {
                    set_toast(secondData.message ?? "Something went wrong", 0)
                    router.push('/login-admin')
                    return false
                }
                setGoogleLogged(secondData.googleLogged)
                await fetchAdmins()
                return true
            } catch {
                set_toast('Something went wrong', 0)
                router.push('/login-admin')
            }
        }
        verifyToken()
    }, [selectedRole])

    function validate_name(name: string, label: string) {
        if (!name.trim()) {
            set_toast(`${label} is required`, 0)
            return false
        }
        if (name.length > 20) {
            set_toast(`${label} must not exceed 20 characters`, 0)
            return false
        }
        const name_regex = /^\p{L}+(?:[ -]\p{L}+)*$/u
        if (!name_regex.test(name)) {
            set_toast(`${label} must contain only letters and spaces`, 0)
            return false
        }
        return true
    }

    function validate_phone() {
        if (!phone_number.trim()) {
            set_toast("Phone number is required", 0)
            return false
        }
        const phone_regex = /^\d{10}$/
        if (!phone_regex.test(phone_number.trim())) {
            set_toast("Phone number is not valid", 0)
            return false
        }
        return true
    }

    function validate_email(emailTovalidate: string) {
        if (!emailTovalidate.trim()) {
            set_toast("Email is empty", 0)
            return false
        }
        const email_regex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}$/
        if (!email_regex.test(emailTovalidate.trim())) {
            set_toast("Invalid email", 0)
            return false
        }
        return true
    }

    function validate_password(passwordToValidate: string) {
        const PASSWORD_RULES = {
            special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/,
            number:    /\d/,
            uppercase: /[A-Z]/,
            lowercase: /[a-z]/
        }
        if (passwordToValidate.length < 8) {
            set_toast('Password must be at least 8 characters', 0)
            return false
        }
        if (!PASSWORD_RULES.lowercase.test(passwordToValidate)) {
            set_toast('Password must contain at least 1 lowercase letter', 0)
            return false
        }
        if (!PASSWORD_RULES.uppercase.test(passwordToValidate)) {
            set_toast('Password must contain at least 1 uppercase letter', 0)
            return false
        }
        if (!PASSWORD_RULES.number.test(passwordToValidate)) {
            set_toast('Password must contain at least 1 number', 0)
            return false
        }
        if (!PASSWORD_RULES.special.test(passwordToValidate)) {
            set_toast('Password must contain at least 1 special character', 0)
            return false
        }
        return true
    }

    async function fetchAdmins() {
        try {
            setTableLoading(true)
            const params = new URLSearchParams()
            if (selectedRole !== 'all')
                params.append('role', selectedRole)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/admins?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok){
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setAdmins(data.admins)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setTableLoading(false)
            setPageLoading(false)
        }
    }

    async function deleteAdmin(admin: AdminsInterface) {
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
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchAdmins()
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setDeleteLoading(false)
        }
    }

    async function cancelDeleteAdmin(admin: AdminsInterface) {
        try {
            const params = new URLSearchParams()
            params.append('id', admin.user_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/cancel-delete-admin?${params.toString()}`, {
                method: 'PATCH',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchAdmins()
        } catch {
            set_toast('Something went wrong', 0)
        }
    }

    function deleteIn(delete_at: Date ) {
        const diff = new Date(delete_at).getTime() - Date.now()
        const houres = Math.ceil(diff / (1000 * 60 * 60))
        if (houres < 24)
            return `Deletes in ${houres}h`
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
        if (days === 1)
            return 'Deletes tomorrow'
        return `Deletes in ${days} days`
    }

    async function updateEmail() {
        try {
            setUpdateLoading(true)
            if (!validate_email(updatedEmail))
                return
            if (!updatedEmailPassword) {
                set_toast("Password required", 0)
                return
            }
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/update-admin-email`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ updatedEmail, updatedEmailPassword })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setUpdateLoading(false)
        }
    }

    async function changePassword() {
        try {
            setUpdateLoading(true)
            if (!currentPassword && !googleLogged){
                set_toast("Password required", 0)
                return
            }
            if (!newPassword){
                set_toast("New password required", 0)
                return
            }
            if (!validate_password(newPassword))
                return
            if (newPassword !== confirmPassword) {
                set_toast("Password don't match", 0)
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
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setUpdateLoading(false)
        }
    }

    function validate() {
        if (!validate_name(firstName, "First name"))
            return false
        if (!validate_name(lastName, "Last name"))
            return false
        if (!validate_phone())
            return false
        if (!validate_email(email))
            return false
        if (!password.trim()) {
            set_toast("Password is required", 0)
            return false
        }
        if (!validate_password(password))
            return
        return true
    }

    async function addAdmin() {
        try {
            setAddAdminLoading(true)
            if (!validate())
                return
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/add-admin`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    phone_number: phone_number.trim(),
                    email: email.trim(),
                    password,
                    region,
                    city
                })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            setAddAdminOpen(false)
            await fetchAdmins()
            return
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setAddAdminLoading(false)
        }
    }

    if (pageLoading)
        return <AdminsPageSkeleton />

    return(
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            {addAdminOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => setAddAdminOpen(false)}
                >
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Add Admin</h2>
                            <button
                                onClick={() => setAddAdminOpen(false)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex flex-col gap-1.5 w-full p-7 overflow-y-auto md:overflow-visible">
                            <div className="flex flex-col sm:flex-row gap-3 w-full">
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <label className="text-sm font-bold text-gray-500">First Name</label>
                                    <div className="relative flex items-center">
                                        <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                        <input
                                            className="py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700 transition-colors"
                                            type="text"
                                            placeholder="Mohamed"
                                            onChange={(e) => setFirstname(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <label className="text-sm font-bold text-gray-500">Last Name</label>
                                    <div className="relative flex items-center">
                                        <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                        <input
                                            className="py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700 transition-colors"
                                            type="text"
                                            placeholder="Mansouri"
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
                                    className="py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700"
                                    type="text"
                                    placeholder="0000000000"
                                    onChange={(e) => setPhonenumber(e.target.value)}
                                />
                            </div>

                            {/* Region & City */}
                            <div className="flex flex-col sm:flex-row gap-3 w-full">
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>Region</label>
                                    <DropDown
                                        option={Array.from(moroccoRegions.keys())}
                                        selected={region}
                                        setSelected={setRegion}
                                        className="w-full flex items-center justify-between bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>city</label>
                                    <DropDown
                                        option={cities}
                                        selected={city}
                                        setSelected={setCity}
                                        className="w-full flex items-center justify-between bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                    />
                                </div>
                            </div>
                            {/* Email */}
                            <p className="text-sm font-bold text-gray-500">Email Address</p>
                            <div className="relative flex items-center">
                                <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                <input
                                    className="py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700"
                                    type="text"
                                    placeholder="name@example.com"
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            {/* Password */}
                            <p className="text-sm font-bold text-gray-500">Password</p>
                            <div className="relative flex items-center">
                                <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                <input
                                    className="py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700"
                                    type={!showPassword ? "password" : "text"}
                                    placeholder="••••••••"
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 flex items-center text-gray-400 hover:text-green-700 transition-colors focus:outline-none cursor-pointer"
                                >
                                    {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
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
                                className="flex items-center justify-center gap-2 px-5 py-2 text-sm text-white font-bold bg-(--tertiary) hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                            >
                                Add Admin
                                {!addAdminLoading ? (
                                    <MdOutlinePersonAddAlt1 className="w-4 h-4" />
                                ) : (
                                    <FaCircleNotch className="animate-spin text-white w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {adminDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => setAdminDelete(null)}>
                    <div
                        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                            <button
                                onClick={() => setAdminDelete(null)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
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
                    </div>
                </div>
            )}
            <DashTile title="Admins" desc="manage admins, change your password" />
            <div className="w-full grid grid-cols-1 xl:grid-cols-5 gap-6 px-8 xl:px-20">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-160 max-h-175 overflow-hidden xl:col-span-3">
                    <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                        <h2 className={`text-lg font-bold text-(--tertiary)  ${poppins.className}`}>Admins</h2>
                        <Segmentedcontrol options={['all', 'admin', 'superadmin']} selected={selectedRole} setSelected={setSelectedRole} className="px-5 py-0.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer" />
                    </div>
                    <div className="relative flex-1 overflow-x-auto">
                        <table className={`w-full text-left transition-all duration-200 ${pageLoading ? 'blur-sm' : ''}`}>
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>admin</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>phone</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>role</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>status</th>
                                    {
                                        requestUser?.role === 'superadmin' ?
                                            <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>action</th>
                                        :
                                            <></>
                                    }
                                </tr>
                            </thead>
                            <tbody className={`${tableLoading ? 'blur' : ''}`}>
                                { admins.length > 0 ?
                                    admins.map((admin) => (
                                        <tr key={admin.user_id}>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-green-100 text-sm font-semibold uppercase text-(--primary)">
                                                        {admin.first_name[0] + admin.last_name[0]}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <p className="text-sm font-medium text-gray-900">{admin.first_name} {admin.last_name}</p>
                                                        <p className="text-xs text-gray-500">{admin.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <p className="text-xs text-gray-500">{admin.phone}</p>
                                            </td>
                                            <td className="px-6 py-3">
                                                {
                                                    admin.role === 'superadmin' ?
                                                        <p className="font-bold text-center text-white bg-(--tertiary) text-sm rounded-2xl w-25">{admin.role}</p>
                                                    :
                                                        <p className="font-bold text-center text-(--tertiary) bg-(--secondary) text-sm rounded-2xl w-15">{admin.role}</p>
                                                }
                                            </td>
                                            <td className="text-center text-xs text-gray-500">
                                                { admin.delete_at ?
                                                        <p className="text-sm font-semibold text-orange-700">{deleteIn(admin.delete_at)}</p>
                                                    :
                                                        'Active'
                                                }
                                            </td>
                                            {
                                                requestUser?.role === 'superadmin' ?
                                                    <>
                                                        <td className="text-center px-2">
                                                            {
                                                                admin.user_id !== requestUser.user_id && !admin.delete_at && (
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); setAdminDelete(admin) }}
                                                                        className="cursor-pointer text-gray-500 p-2 rounded-lg hover:bg-red-50 hover:text-red-700"
                                                                    >
                                                                        <TbTrash className="w-5 h-5"/>
                                                                    </button>
                                                                )
                                                            }
                                                            {
                                                                admin.user_id !== requestUser.user_id && admin.delete_at && (
                                                                    <p
                                                                        onClick={() => cancelDeleteAdmin(admin)}
                                                                        className="text-md text-(--tertiary) font-semibold hover:underline cursor-pointer">
                                                                        cancel
                                                                    </p>
                                                                )
                                                            }
                                                        </td>
                                                    </>
                                                :
                                                    <></>
                                            }

                                        </tr>
                                    ))
                                :
                                    <tr>
                                        <td colSpan={requestUser?.role === 'superadmin' ? 5 : 3} className="h-30 text-center align-middle text-gray-600">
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
                        requestUser?.role === 'superadmin' ?
                            <button className="w-full text-2xl bg-white py-2 hover:bg-gray-200 cursor-pointer shrink-0" onClick={() => setAddAdminOpen(true)}>
                                +
                            </button>
                            :
                            <></>
                    }
                </div>
                <div className="flex flex-col gap-6 xl:col-span-2">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4">
                            <div className="flex items-center gap-2">
                                <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-green-100 text-sm font-semibold uppercase text-(--primary)">
                                    {
                                        requestUser?.first_name && requestUser.last_name ?
                                            requestUser.first_name[0] + requestUser.last_name[0]
                                        :
                                            '—'
                                    }
                                </div>
                                <div>
                                    <h2 className={`text-lg font-bold text-(--tertiary) ${poppins.className}`}>My account</h2>
                                    {
                                        requestUser?.email ? 
                                            <p className="text-gray-500">{requestUser.email}</p>
                                        :
                                            '—'
                                    }
                                </div>
                            </div>
                        </div>
                        <div className="w-full px-6">
                            <div className="flex items-center bg-gray-100 rounded-xl p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setChoice('email')}
                                    className={`${poppins.className} flex-1 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                                        choice === 'email' ? 'bg-(--tertiary) shadow-sm text-white' : 'text-gray-500'
                                    }`}
                                >
                                    Email
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setChoice('password')}
                                    className={`${poppins.className} flex-1 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                                        choice ==='password' ? 'bg-(--tertiary) shadow-sm text-white' : 'text-gray-500'
                                    }`}
                                >
                                    Password
                                </button>
                            </div>
                        </div>
                        {
                            choice === 'password' ?
                                <div className="p-6 flex flex-col gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                                        <div className="relative flex items-center">
                                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className={`py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700 ${googleLogged ? 'cursor-not-allowed' : ''}`}
                                                value={currentPassword}
                                                type={!showCurrentPassword ? "password" : "text"}
                                                placeholder='••••••••'
                                                disabled={googleLogged}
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
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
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
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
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

                                    <button
                                        onClick={changePassword}
                                        disabled={updateLoading}
                                        className="w-full flex items-center justify-center gap-2 px-5 py-2.5 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg cursor-pointer">
                                        Update
                                        {!updateLoading ? <MdSystemUpdateAlt className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                    </button>
                                </div>
                            :
                                <div className="p-6 flex flex-col gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">New Email</label>
                                        <div className="relative flex items-center">
                                            <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                                placeholder='name@example.com'
                                                value={updatedEmail}
                                                onChange={(e) => setUpdatedEmail(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                                        <div className="relative flex items-center">
                                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className={`py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700 ${googleLogged ? 'cursor-not-allowed' : ''}`}
                                                value={updatedEmailPassword}
                                                type={!showUpdatedEmailPassword ? "password" : "text"}
                                                placeholder='••••••••'
                                                disabled={googleLogged}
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
                                    <button
                                        onClick={updateEmail}
                                        disabled={updateLoading}
                                        className="w-full flex items-center justify-center gap-2 px-5 py-2.5 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg cursor-pointer">
                                        Update
                                        {!updateLoading ? <MdSystemUpdateAlt className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                    </button>
                                </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}