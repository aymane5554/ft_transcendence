"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiMail, FiUser, FiArrowRight, FiPhone, FiEyeOff, FiEye } from "react-icons/fi"
import { set_toast } from '@/utils/toast' 
import { poppins, inter } from "../../../tools/fonts"
import { FaStaffSnake } from "react-icons/fa6";
import DropDown from "@/components/Dropdown"
import { moroccoRegions } from "@/tools/regions"
import Image from 'next/image';
import Logo from '@/public/logo.png';
import { FaGoogle } from "react-icons/fa";
import { FaCircleNotch } from "react-icons/fa"

export default function Register() {

    const router = useRouter()

    const [first_name, setfirstname] = useState<string>('')
    const [last_name, setlastname] = useState<string>('')
    const [phone_number, setphonenumber] = useState<string>('')
    const [role, setrole] = useState<string>('client')
    const [email, setemail] = useState<string>('')
    const [password, setpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    useEffect(() => {
        setCities(moroccoRegions.get(region)!)
    }, [region])

    useEffect(() => {
        setCity(cities[0])
    }, [cities])

    useEffect(()=> {
        async function verify_token() {
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-token`, { credentials: 'include' })
            if (response.ok)
                router.push('/')
        }
        verify_token()
    }, [])

    function validate_name(name: string, flag: number) {
        if (!name.trim()) {
            if (!flag)
                set_toast("First name is required", 0)
            else
                set_toast("Last name is required", 0)
            return false
        }
        if (name.length > 20) {
            if (!flag)
                set_toast("First name must not exceed 20 characters", 0)
            else
                set_toast("Last name must not exceed 20 characters", 0)
            return false
        }
        const name_regex = /^\p{L}+(?:[ -]\p{L}+)*$/u
        if (!name_regex.test(name)) {
            if (!flag)
                set_toast("First name must contain only letters and spaces", 0)
            else
                set_toast("Last name must contain only letters and spaces", 0)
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

    function validate_email() {
        if (!email.trim()) {
            set_toast("Email is empty", 0)
            return false
        }
        const email_regex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}$/
        if (!email_regex.test(email.trim())) {
            set_toast("Invalid email", 0)
            return false
        }
        return true
    }

    function validate_password() {
        const PASSWORD_RULES = {
            special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/,
            number:    /\d/,
            uppercase: /[A-Z]/,
            lowercase: /[a-z]/
        }
        if (password.length < 8) {
            set_toast('Password must be at least 8 characters', 0)
            return false
        }
        if (!PASSWORD_RULES.lowercase.test(password)) {
            set_toast('Password must contain at least 1 lowercase letter', 0)
            return false
        }
        if (!PASSWORD_RULES.uppercase.test(password)) {
            set_toast('Password must contain at least 1 uppercase letter', 0)
            return false
        }
        if (!PASSWORD_RULES.number.test(password)) {
            set_toast('Password must contain at least 1 number', 0)
            return false
        }
        if (!PASSWORD_RULES.special.test(password)) {
            set_toast('Password must contain at least 1 special character', 0)
            return false
        }
        return true
    }

    function validate() {
        if (!validate_name(first_name, 0))
            return false
        if (!validate_name(last_name, 1))
            return false
        if (!validate_phone())
            return false
        if (!validate_email())
            return false
        if (!password.trim()) {
            set_toast("Password is required", 0)
            return false
        }
        if (!validate_password())
            return false
        return true
    }

    async function register_handler() {
        if (loading)
            return
        if (!validate())
            return
        setloading(true)
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/register`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    first_name: first_name.trim(),
                    last_name: last_name.trim(),
                    phone_number: phone_number.trim(),
                    email: email.trim(),
                    role,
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
            setloading(false)
            set_toast(data.message, 1)
            router.push('/login')
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setloading(false)
        }
    }

    return (
        <div className={`flex justify-center md:items-center md:min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-2 rounded-4xl md:border-2 border-gray-300 px-10 py-8 w-160'>
                <Image src={Logo} alt='logo' width={60} height={60} />
                <h1 className={`text-3xl text-(--tertiary) font-bold ${poppins.className}`}>Create an Account</h1>
                <p className="text-sm text-gray-500">Join Pharminfo to find or manage pharmacies easily.</p>
                <div className="flex flex-col gap-4 w-full">
                    <div className="flex flex-col gap-1.5 w-full">
                        <div className="flex gap-3 w-full">
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="text-sm font-bold text-gray-500">First Name</label>
                                <div className="relative flex items-center">
                                    <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                    <input
                                        className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700 transition-colors'
                                        type="text" 
                                        placeholder='Mohamed'
                                        onChange={(e) => setfirstname(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="text-sm font-bold text-gray-500">Last Name</label>
                                <div className="relative flex items-center">
                                    <FiUser className="w-5 h-5 text-gray-400 absolute left-3 pointer-events-none" />
                                    <input
                                        className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700 transition-colors'
                                        type="text" 
                                        placeholder='Mansouri'
                                        onChange={(e) => setlastname(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                        <p className="text-sm font-bold text-gray-500">Phone Number</p>
                        <div className="relative flex items-center">
                            <FiPhone className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700'
                                type="text" 
                                placeholder='0000000000'
                                onChange={(e) => {setphonenumber(e.target.value)}}
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 w-full">
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="block text-sm font-semibold text-gray-500">Region</label>
                                <DropDown
                                    option={Array.from(moroccoRegions.keys())}
                                    selected={region}
                                    setSelected={setRegion}
                                    className='w-full flex items-center justify-between bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors'
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="block text-sm font-semibold text-gray-500">City</label>
                                <DropDown
                                    option={cities}
                                    selected={city}
                                    setSelected={setCity}
                                    className='w-full flex items-center justify-between bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors'
                                />
                            </div>
                        </div>
                        <p className="text-sm font-bold text-gray-500">Create account as:</p>
                        <div className="flex items-center justify-center bg-gray-100 rounded-xl p-1 w-full">
                            <button
                                type="button"
                                onClick={() => setrole('client')}
                                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'client' ? 'bg-white  shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                <FiUser className="w-4 h-4" />
                                Client
                            </button>
                            <button
                                type="button"
                                onClick={() => setrole('pharmacy')}
                                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'pharmacy' ? 'bg-white  shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                <FaStaffSnake className="w-4 h-4" />
                                Pharmacy
                            </button>
                        </div>
                        <p className="text-sm font-bold text-gray-500">Email Address</p>
                        <div className="relative flex items-center">
                            <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700'
                                type="text" 
                                placeholder='name@example.com'
                                onChange={(e) => {setemail(e.target.value)}}
                            />
                        </div>
                        <p className="text-sm font-bold text-gray-500">Password</p>
                        <div className="relative flex items-center">
                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700' 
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
                    <span className="text-xs text-gray-400">
                        By signing up, you agree to our{' '}
                        <Link href="/terms-of-use" className="text-(--tertiary) font-bold cursor-pointer hover:underline">
                            Terms of Use
                        </Link>
                        {'.'}
                    </span>
                    <button 
                        onClick={register_handler}
                        className={`group flex items-center justify-center gap-2 p-3 rounded-xl bg-(--tertiary) hover:opacity-80 text-white text-base font-bold w-full transition-all shadow-sm
                            ${loading ? '' : 'cursor-pointer'}`} 
                    >
                        {loading ? (
                            <>
                                <span>REGISTER</span>
                                <FaCircleNotch className="w-5 h-5 animate-spin" />
                            </>
                        ) : (
                            <>
                                <span>REGISTER</span>
                                <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                    <div className="flex items-center w-full my-2">
                        <div className="grow border-t border-gray-300"></div>
                        <span className="px-3 text-xs font-semibold text-gray-400 uppercase">OR</span>
                        <div className="grow border-t border-gray-300"></div>
                    </div>
                    <button
                        className='flex items-center justify-center gap-2 p-3 rounded-xl border border-gray-300 bg-white font-bold cursor-pointer w-full hover:bg-gray-50 transition-colors shadow-sm'
                        onClick={() => { window.location.href = `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/google` }}>
                        <FaGoogle className="w-5 h-5" />
                        Continue with Google
                    </button>
                </div>
                <div className="flex flex-row">
                    <p className='text-gray-600 text-sm font-inter'>
                        Already have an account?{' '}
                        <Link href="/login" className="text-(--tertiary) font-bold cursor-pointer hover:underline">
                            Log in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}