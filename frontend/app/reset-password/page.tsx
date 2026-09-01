"use client"

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiArrowRight, FiLoader, FiAlertCircle, FiArrowLeft, FiEyeOff, FiEye } from "react-icons/fi"
import { FaRegCheckCircle } from "react-icons/fa"
import { toast } from 'react-toastify'
import Link from 'next/link'
import { jakarta, inter } from '../fonts'

export default function ResetPassword() {

    const router = useRouter()
    const search_params = useSearchParams()
    const token: string | null = search_params.get('token')

    const [password, setpassword] = useState<string>('')
    const [confirmedpassword, setconfirmedpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [tokenstatus, settokenstatus] = useState<'valid' | 'invalid' | 'loading'>('loading')
    const [passwordreseted, setpasswordreseted] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)

    useEffect(() => {
        async function check_token() {
            try {
                const response = await fetch(`http://localhost:4000/auth/verify-reset-password-token?token=${token}`)
                if (!response.ok) {
                    settokenstatus('invalid')
                    return
                }
                settokenstatus('valid')
            } catch(error) {
                settokenstatus('invalid')
            }
        }
        if (!token)
            settokenstatus('invalid')
        check_token()
    }, [token])

    function set_toast(msg: string, option: number) {
        if (!option) {
            toast.error(msg, {
                icon: false,
                hideProgressBar: true,
                style: {
                    background: "#D65A40",
                    color: "#fff",
                    fontWeight: 'bold'
                }
            })
        } else {
            toast.success(msg, {
                icon: false,
                hideProgressBar: true,
                style: {
                    background: "#3CC251",
                    color: "#fff",
                    fontWeight: 'bold'
                }
            })
        }
    }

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
            const response = await fetch('http://localhost:4000/auth/reset-password', {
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
                <div className='bg-white flex flex-col items-center text-center gap-4 border border-gray-300 rounded-4xl p-10 w-140 shadow-sm'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className={`text-xl font-bold text-gray-900 ${jakarta.className}`}>Invalid or Expired Link</h1>
                    <p className="text-sm text-gray-600">This password reset link is no longer valid. Either your Link expired after 15 minutes or the reset token is invalid</p>
                    <button 
                        onClick={() => router.push('/forgot-password')}
                        className="mt-2 p-3 bg-green-700 text-white font-bold rounded-md w-full hover:bg-green-900 transition-colors cursor-pointer"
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
            <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-10 border-2 rounded-4xl max-[600px]:border-none border-gray-300 rounded p-10 w-140'>
                <div className="flex flex-col gap-4 w-full">
                    <div className="text-center">
                        <h1 className={`text-3xl font-bold text-green-700 ${jakarta.className}`}>enter your new password</h1>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                        {/* Password */}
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
                        <p className="text-sm font-bold text-gray-500">Confirm password</p>
                        <div className="relative flex items-center">
                            <FiLock className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700' 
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
                        className={`group flex items-center justify-center gap-2 p-3 rounded-md bg-green-700 text-white text-base font-bold w-full transition-all shadow-sm
                            ${loading ? 'opacity-70' : 'hover:bg-green-800 cursor-pointer'}`} 
                    >
                        {loading ? (
                            <>
                                <span>SEND</span>
                                <FiLoader className="w-5 h-5 animate-spin" />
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
            <div className='flex justify-center items-center min-h-screen w-full bg-gray-100'>
                <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-2 border-2 rounded-4xl max-[600px]:border-none border-gray-300 rounded p-10 w-140 text-center'>
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
                        <FaRegCheckCircle className="w-8 h-8 text-green-700" />
                    </div>
                    <h1 className='text-3xl font-bold text-green-700'>password reseted successfully</h1>
                    <Link 
                        href="/login" 
                        className="mt-6 flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-900 hover:underline transition-all"
                    >
                        <FiArrowLeft className="w-4 h-4 group-hover:translate-x-1" />
                        Back to login
                    </Link>
                </div>
            </div>
        )
    )

}