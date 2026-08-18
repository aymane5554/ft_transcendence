"use client"

import { useState } from 'react'
import { FiMail, FiArrowRight, FiLoader, FiArrowLeft } from "react-icons/fi"
import { toast } from 'react-toastify'

export default function ForgotPassword() {

    const [email, setemail] = useState('')
    const [loading, setloading] = useState(false)
    const [sent, setsent] = useState(false)

    function set_toast(msg: string, option: number) {
        if (!option) {
            toast.error(msg, {
                style: {
                    background: "#f3f4f6",
                    color: "#000"
                }
            })
        } else {
            toast.success(msg, {
                style: {
                    background: "#f3f4f6",
                    color: "#000"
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
                headers: {
                    'content-type': 'application/json'
                },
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
            <div className='flex justify-center items-center min-h-screen w-full bg-gray-100'>
                <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-10 border-2 max-[600px]:border-none border-gray-300 rounded p-8 w-120'>
                    <div className="flex flex-col gap-4 w-full">
                        <div className="text-center">
                            <h1 className='text-3xl font-bold text-green-800'>Enter your email address</h1>
                        </div>
                        <div className="flex flex-col gap-1.5 w-full">
                            {/* Email */}
                            <p className="text-sm font-bold text-gray-500">Email Address</p>
                            <div className="relative flex items-center">
                                <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                <input
                                    className='py-3 pr-3 pl-10 text-sm text-black bg-white outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-800'
                                    type="text" 
                                    placeholder='name@example.com'
                                    onChange={(e) => {setemail(e.target.value)}}
                                />
                            </div>
                        </div>
                        <button 
                            onClick={send_button_handler}
                            className={`group flex items-center justify-center gap-2 p-3 rounded-md bg-green-800 text-white text-base font-bold w-full transition-all shadow-sm
                                ${loading ? 'opacity-70' : 'hover:bg-green-900 cursor-pointer'}`} 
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
                <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-6 border-2 max-[600px]:border-none border-gray-300 rounded p-8 w-120 text-center'>
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
                        <FiMail className="w-8 h-8 text-green-800" />
                    </div>

                    <h1 className='text-3xl font-bold text-green-800'>Check your inbox</h1>
                    <p className="text-sm font-bold text-gray-500">
                        If an account exists for that email, a password reset link has been sent. Please check your spam folder if you don't see it within a few minutes.
                    </p>
                </div>
            </div>
        )
    )
}