'use client'

import { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { FiUser, FiMail, FiPhone, FiEye, FiEyeOff, FiLock } from 'react-icons/fi'
import { MdOutlinePersonAddAlt1 } from 'react-icons/md'
import { poppins } from '@/tools/fonts'
import { moroccoRegions } from '@/tools/regions'
import DropDown from '@/components/Dropdown'
import { set_toast } from '@/utils/toast'

export interface AdminsInterface {
    user_id: string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin',
    delete_at: Date | null
}

interface AddAdminModalProps {
    addAdminOpen: boolean,
    setAddAdminOpen: Dispatch<SetStateAction<boolean>>,
    fetchAdmins: () => Promise<void>
}

export default function AddAdminModal({
    addAdminOpen,
    setAddAdminOpen,
    fetchAdmins
}: AddAdminModalProps) {
    const [addAdminLoading, setAddAdminLoading] = useState<boolean>(false)
    const [firstName, setFirstname] = useState<string>('')
    const [lastName, setLastname] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [phone_number, setPhonenumber] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [regions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    useEffect(() => {
        setCities(moroccoRegions.get(region)!)
    }, [region])

    useEffect(() => {
        setCity(cities[0])
    }, [cities])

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
            return false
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

    if (!addAdminOpen)
        return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => setAddAdminOpen(false)}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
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
                        className="flex items-center justify-center gap-2 px-5 py-2 text-sm text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg transition-colors cursor-pointer"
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
    )
}
