"use client"

import { useState, useEffect } from 'react'
import { FiMail, FiArrowRight, FiLoader } from "react-icons/fi"
import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'
import { poppins, inter } from '../fonts'

export default function ForgotPassword() {
    
    const router = useRouter()

    const [email, setemail] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [sent, setsent] = useState<boolean>(false)

    useEffect(()=> {
        async function verify_token() {
            try {
                const response = await fetch('http://localhost:4000/auth/verify-token', { credentials: 'include' })
                if (response.ok) {
                    set_toast('You are already signed in', 0)
                    router.push('/home')
                }
            } catch(error) {
                console.log(error)
            }
        }
        verify_token()
    }, [])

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
        try {
            const response = await fetch('http://localhost:4000/auth/forgot-password', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ email })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                setloading(false)
                return
            }
            setloading(false)
            setsent(true)
        } catch(error) {
            setloading(false)
            console.log(error)
        }
    }

    return (
        !sent ? (
            <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
                <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-10 border-2 rounded-4xl max-[600px]:border-none border-gray-300 rounded p-10 w-140'>
                    <div className="flex flex-col gap-4 w-full">
                        <div className="text-center">
                            <h1 className={`text-3xl font-bold text-green-700 ${poppins.className}`}>Enter your email address</h1>
                        </div>
                        <div className="flex flex-col gap-1.5 w-full">
                            {/* Email */}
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
                        <FiMail className="w-8 h-8 text-green-700" />
                    </div>

                    <h1 className={`text-3xl font-bold text-green-700 ${poppins.className}`}>Check your inbox</h1>
                    <p className="text-sm font-bold text-gray-500">
                        If an account exists for that email, a password reset link has been sent. Please check your spam folder if you don't see it within a few minutes.
                    </p>
                </div>
            </div>
        )
    )
}