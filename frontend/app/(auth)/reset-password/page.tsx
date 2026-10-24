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
            try {
                if (!token) {
                    settokenstatus('invalid')
                    return
                }
                const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-reset-password-token?token=${token}`)
                if (!response.ok) {
                    settokenstatus('invalid')
                    return
                }
                settokenstatus('valid')
            } catch(error) {
                settokenstatus('invalid')
            }
        }
        check_token()
    }, [])

    async function send_button_handler() {
        if (loading)
            return
        setloading(true)
        if (confirmedpassword !== password) {
            set_toast('password doens\'t match ', 0)
            setloading(false)
            return
        }
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/reset-password`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ password, token })
            })
            const data = await response.json()
            if (!response.ok) {
                setloading(false)
                set_toast(data.message, 0)
                return
            }
            setloading(false)
            setpasswordreseted(true)
        } catch(error) {
            setloading(false)
            console.log(error)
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
                <div className='bg-white flex flex-col items-center text-center gap-4 border border-gray-300 rounded-4xl p-10 w-160 shadow-sm mb-10 sm:mb-0'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className={`text-xl font-bold text-(--tertiary) ${poppins.className}`}>Invalid or Expired Link</h1>
                    <p className="text-sm text-gray-600">This password reset link is no longer valid. Either the link has expired (links are only valid for 15 minutes) or the reset token is invalid.</p>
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
            <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-10 border-2 rounded-4xl max-[600px]:border-none border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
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
                                <span>SEND</span>
                                <FaCircleNotch className="w-5 h-5 animate-spin" />
                            </>
                        ) : (
                            <>
                                <span>SEND</span>
                                <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
        ) : (
            <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
                <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-2 border-2 rounded-4xl max-[600px]:border-none border-gray-300 p-10 w-140 text-center mb-10 sm:mb-0'>
                    <div className="w-16 h-16 bg-(--secondary) rounded-full flex items-center justify-center mb-2">
                        <FaRegCheckCircle className="w-8 h-8 text-(--tertiary)" />
                    </div>
                    <h1 className={`text-3xl font-bold text-(--tertiary) ${poppins.className}`}>Password reset successfully</h1>
                    <Link 
                        href="/login" 
                        className="mt-6 flex items-center gap-2 text-sm font-bold text-(--tertiary) hover:opacity-80 hover:underline transition-all"
                    >
                        <FiArrowLeft className="w-4 h-4 group-hover:translate-x-1" />
                        Back to login
                    </Link>
                </div>
            </div>
        )
    )

}