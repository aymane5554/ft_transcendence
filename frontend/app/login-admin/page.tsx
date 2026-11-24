"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiMail, FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi"
import Image from 'next/image';
import Logo from '@/public/logo.png';
import { set_toast } from '@/utils/toast'
import { FaCircleNotch } from "react-icons/fa"
import { poppins, inter } from '@/tools/fonts'

export default function AdminLogin() {

    const router = useRouter()

    const [email, setemail] = useState<string>('')
    const [password, setpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)

    useEffect(()=> {
        async function verify_token() {
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
            if (response.ok)
                router.push('/admin/users')
        }
        verify_token()
    }, [])

    function validate() {
        if (!email.trim()) {
            set_toast("Email is empty", 0)
            return false
        }
        const email_regex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}$/
        if (!email_regex.test(email.trim())) {
            set_toast("Invalid email", 0)
            return false
        }
        if (!password.trim()) {
            set_toast("Password is required", 0)
            return false
        }
        return true
    }

    async function loginHandler() {
        try {
            if (loading)
                return
            setloading(true)
            if (!validate())
                return
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/login-admin`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({email: email.trim(), password})
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            router.push('/login-admin/2fa')
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setloading(false)
        }
    }

    return (
        <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
                <Image src={Logo} alt='logo' width={60} height={60} />
                <div className="text-center">
                    <h1 className={`text-3xl text-(--tertiary) font-bold ${poppins.className}`}>Administrator</h1>
                    <p className="mt-2 text-sm text-gray-600">Manage users, pharmacies and products.</p>
                </div>
                <div className="flex flex-col gap-4 w-full">
                    <div className="flex flex-col gap-1.5 w-full">
                        <p className="text-sm font-bold text-gray-500">Email Address</p>
                        <div className="relative flex items-center">
                            <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700'
                                type="text" 
                                placeholder='name@example.com'
                                onChange={(e) => {setemail(e.target.value)}}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full mt-0">
                        <div className="flex justify-between items-center w-full">
                            <p className="text-sm font-bold text-gray-500">Password</p>
                            <Link href="/forgot-password" className="text-sm text-(--tertiary) font-bold hover:underline cursor-pointer">Forgot Password?</Link>
                        </div>
                        <div className="relative flex items-center">
                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700' 
                                type={ !showpassword ? "password" : "text" }
                                placeholder='••••••••'
                                onChange={(e) => {setpassword(e.target.value)}}
                            />
                            <button
                                type="button"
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
                </div>
                <button
                    onClick={loginHandler}
                    className={`group flex items-center justify-center gap-2 p-3 rounded-md bg-(--tertiary) hover:opacity-80 text-white text-base font-bold w-full transition-all shadow-sm 
                        ${loading ? '' : 'cursor-pointer'}`} 
                >
                    {loading ? (
                        <>
                            <span>Login As Admin</span>
                            <FaCircleNotch className="w-5 h-5 animate-spin" />
                        </>
                    ) : (
                        <>
                            <span>Login As Admin</span>
                            <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                        </>
                    )}
                </button>
                <Link href="/login" className='text-(--tertiary) text-sm font-bold cursor-pointer hover:underline'>Back to normal login</Link>
            </div>
        </div>
    )
}