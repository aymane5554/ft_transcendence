"use client"

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiArrowRight, FiLoader, FiAlertCircle, FiArrowLeft, FiEyeOff, FiEye } from "react-icons/fi"
import { FaRegCheckCircle } from "react-icons/fa"
import { set_toast } from '@/utils/toast'
import Link from 'next/link'
import { poppins, inter } from '@/app/fonts'
import { FaCircleNotch } from "react-icons/fa"

export default function ResetPassword() {

    const router = useRouter()
    const token: string | null = useSearchParams().get('token')

    const [password, setpassword] = useState<string>('')
    const [confirmedpassword, setconfirmedpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [tokenstatus, settokenstatus] = useState<'valid' | 'invalid' | 'loading'>('loading')
    const [passwordreseted, setpasswordreseted] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)

    useEffect(() => {
        async function check_token() {
            if (!token) {
                settokenstatus('invalid')
                return
            }
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-reset-password-token?token=${token}`)
                if (!response.ok) {
                    settokenstatus('invalid')
                    return
                }
                settokenstatus('valid')
            } catch {
                settokenstatus('invalid')
                set_toast("Somehing went wrong", 0)
            }
        }
        check_token()
    }, [])

    function validate_password() {
        const password_rules = {
            special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/,
            number:    /\d/,
            uppercase: /[A-Z]/,
            lowercase: /[a-z]/
        }
        if (password.length < 8) {
            set_toast('Password must be at least 8 characters', 0)
            return false
        }
        if (!password_rules.lowercase.test(password)) {
            set_toast('Password must contain at least 1 lowercase letter', 0)
            return false
        }
        if (!password_rules.uppercase.test(password)) {
            set_toast('Password must contain at least 1 uppercase letter', 0)
            return false
        }
        if (!password_rules.number.test(password)) {
            set_toast('Password must contain at least 1 number', 0)
            return false
        }
        if (!password_rules.special.test(password)) {
            set_toast('Password must contain at least 1 special character', 0)
            return false
        }
        return true
    }

    function validate() {
        if (!password.trim()) {
            set_toast("Password is required", 0)
            return false
        }
        if (!validate_password())
            return false
        return true
    }

    async function send_button_handler() {
        if (loading)
            return
        try {
            setloading(true)
            if (!validate())
                return
            if (confirmedpassword !== password) {
                set_toast('password doens\'t match ', 0)
                setloading(false)
                return
            }
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/reset-password`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ password, token })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setpasswordreseted(true)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setloading(false)
        }
    }

    if (tokenstatus === 'loading') {
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100 w-full'>
                <FiLoader className="w-8 h-8 animate-spin text-green-700" />
            </div>
        )
    }

    if (tokenstatus === 'invalid') {
        return (
            <div className={`flex justify-center items-center min-h-screen bg-gray-100 p-4 w-full ${inter.className}`}>
                <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className={`text-xl font-bold text-(--tertiary) ${poppins.className}`}>Invalid or Expired Link</h1>
                    <p className="text-sm text-gray-600">This password reset link is no longer valid. Either the link has expired (links are only valid for 10 minutes) or the reset token is invalid.</p>
                    <button 
                        onClick={() => router.push('/forgot-password')}
                        className="mt-2 p-3 bg-(--tertiary) text-white font-bold rounded-md w-full hover:opacity-80 transition-colors cursor-pointer"
                    >
                        Request New Link
                    </button>
                </div>
            </div>
        )
    }

    return (
        !passwordreseted ? (
        <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
                <div className="flex flex-col gap-4 w-full">
                    <div className="text-center">
                        <h1 className={`text-3xl font-bold text-(--tertiary) ${poppins.className}`}>Enter your new password</h1>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                        {/* Password */}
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
                        {/* Confirm password */}
                        <p className="text-sm font-bold text-gray-500">Confirm Password</p>
                        <div className="relative flex items-center">
                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700' 
                                type={ !showpassword ? "password" : "text" }
                                placeholder='••••••••'
                                onChange={(e) => {setconfirmedpassword(e.target.value)}}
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
                        onClick={send_button_handler}
                        className={`group flex items-center justify-center gap-2 p-3 rounded-md bg-(--tertiary) hover:opacity-80 text-white text-base font-bold w-full transition-all shadow-sm
                            ${loading ? '' : 'cursor-pointer'}`} 
                    >
                        {loading ? (
                            <>
                                <span>Send</span>
                                <FaCircleNotch className="w-5 h-5 animate-spin" />
                            </>
                        ) : (
                            <>
                                <span>Send</span>
                                <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
        ) : (
            <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 px-4 ${inter.className}`}>
                <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-6 sm:p-10 w-full max-w-160 mb-10 sm:mb-0'>
                    <div className="w-16 h-16 bg-(--secondary) rounded-full flex items-center justify-center mb-2">
                        <FaRegCheckCircle className="w-8 h-8 text-(--tertiary)" />
                    </div>
                    <h1 className={`text-2xl sm:text-3xl text-center font-bold text-(--tertiary) ${poppins.className}`}>
                        Password reset successfully
                    </h1>
                    <Link
                        href="/login"
                        className="group mt-6 flex items-center gap-2 text-sm font-bold text-(--tertiary) hover:opacity-80 hover:underline transition-all"
                    >
                        <FiArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to login
                    </Link>
                </div>
            </div>
        )
    )

}