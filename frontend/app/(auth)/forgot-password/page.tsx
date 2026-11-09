"use client"

import { useState, useEffect } from 'react'
import { FiMail, FiArrowRight } from "react-icons/fi"
import { useRouter } from 'next/navigation'
import { poppins, inter } from '@/app/fonts'
import { set_toast } from '../../../utils/toast'
import { FaCircleNotch } from "react-icons/fa"


export default function ForgotPassword() {
    
    const router = useRouter()

    const [email, setemail] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [sent, setsent] = useState<boolean>(false)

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
        if (!email_regex.test(email.trim()))
            return false
        return true
    }

    async function send_button_handler() {
        if (loading)
            return
        try {
            setloading(true)
            if (!validate()) {
                set_toast('Invalid email', 0)
                return
            }
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ email: email.trim() })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setloading(false)
            setsent(true)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setloading(false)
        }
    }

    return (
            !sent ? (
                <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
                    <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
                        <div className="flex flex-col gap-4 w-full">
                            <div className="text-center">
                                <h1 className={`text-3xl font-bold text-(--tertiary) ${poppins.className}`}>Enter your email address</h1>
                            </div>
                            <div className="flex flex-col gap-1.5 w-full">
                                <p className="text-sm font-bold text-gray-500">Email Address</p>
                                <div className="relative flex items-center">
                                    <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                    <input
                                        className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-xl border border-gray-300 w-full focus:border-green-700'
                                        type="text" 
                                        placeholder='name@example.com'
                                        onChange={(e) => {setemail(e.target.value)}}
                                    />
                                </div>
                            </div>
                            <button 
                                onClick={send_button_handler}
                                className={`group flex items-center justify-center gap-2 p-3 rounded-xl bg-(--tertiary) hover:opacity-80 text-white text-base font-bold w-full transition-all shadow-sm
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
                            <FiMail className="w-8 h-8 text-(--tertiary)" />
                        </div>
                        <h1 className={`text-3xl font-bold text-(--tertiary) ${poppins.className}`}>Check your inbox</h1>
                        <p className="text-sm font-bold text-gray-500">
                            If an account exists for that email, a password reset link has been sent. Please check your spam folder if you don't see it within a few minutes.
                        </p>
                    </div>
                </div>
            )
        )
}