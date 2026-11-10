"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiMail, FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi"
import { poppins, inter } from '@/app/fonts'
import { set_toast } from '../../../utils/toast'
import Image from 'next/image';
import Logo from '@/public/logo.png';
import { FaGoogle } from "react-icons/fa";
import { FaCircleNotch } from "react-icons/fa"

export default function Login() {
    
    const router = useRouter()

    const [email, setemail] = useState<string>('')
    const [password, setpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)

    useEffect(()=> {
        async function verify_token() {
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-token`, { credentials: 'include' })
            if (response.ok)
                router.push('/')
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

    async function login_handler() {
        if (loading)
            return
        try {
            setloading(true)
            if (!validate())
                return
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/login`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({email: email.trim(), password})
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            data.enable_2fa ? router.push('/login/2fa') : router.push('/')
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
                    <h1 className={`text-3xl text-(--tertiary) font-bold ${poppins.className}`}>Welcome Back</h1>
                    <p className="mt-2 text-sm text-gray-600">Sign in to manage your prescriptions and wellness.</p>
                </div>
                <div className="flex flex-col gap-4 w-full">
                    <div className="flex flex-col gap-1.5 w-full">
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
                    </div>
                    <div className="flex flex-col gap-1.5 w-full mt-0">
                        <div className="flex justify-between items-center w-full">
                            <p className="text-sm font-bold text-gray-500">Password</p>
                            <Link href="/forgot-password" className="text-sm text-(--tertiary) font-bold hover:underline cursor-pointer">Forgot Password?</Link>
                        </div>
                        <div className="relative flex items-center">
                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700' 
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
                    <button
                        onClick={login_handler}
                        className={`group flex items-center justify-center gap-2 p-3 rounded-xl bg-(--tertiary) hover:opacity-80 text-white text-base font-bold w-full transition-all shadow-sm 
                            ${loading ? '' : 'cursor-pointer'}`} 
                    >
                        {loading ? (
                            <>
                                <span>Login</span>
                                <FaCircleNotch className="w-5 h-5 animate-spin" />
                            </>
                        ) : (
                            <>
                                <span>Login</span>
                                <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                    <div className="flex items-center w-full my-2">
                        <div className="grow border-t border-gray-300"></div>
                        <span className="px-3 text-xs font-semibold text-gray-400 uppercase">OR</span>
                        <div className="grow border-t border-gray-300"></div>
                    </div>
                    <button className='flex items-center justify-center gap-2 p-3 rounded-xl border border-gray-300 bg-white font-bold cursor-pointer w-full hover:bg-gray-50 transition-colors shadow-sm'
                            onClick={() => { window.location.href = `${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/google` }}>
                        <FaGoogle className="w-5 h-5" />
                        Continue with Google
                    </button>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <p className='text-gray-600 text-sm'>
                        Don't have an account?{' '}
                        <Link href="/register" className="text-(--tertiary) font-bold cursor-pointer hover:underline">
                            Register
                        </Link>
                    </p>
                    <Link href="/login-admin" className='text-(--tertiary) text-sm font-bold curso hover:underline'>Login as admin</Link>
                </div>
            </div>
        </div>
    )
}