import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiArrowRight, FiPhone, FiLoader, FiAlertCircle } from "react-icons/fi"
import { FcGoogle } from 'react-icons/fc'
import { toast } from 'react-toastify'

export default function ResetPassword() {

    const router = useRouter()
    const search_params = useSearchParams()
    const token = search_params.get('token')

    const [password, setpassword] = useState('')
    const [loading, setloading] = useState(false)
    const [tokenstatus, settokenstatus] = useState('loading')

    async function check_token() {
        try {
            const response = await fetch(`http://localhost:3001/auth/verify-reset-token?token=${token}`)
            if (!response.ok)
                settokenstatus('invalid')
            settokenstatus('valid')
        } catch(error) {
            settokenstatus('invalid')
        }
    }

    useEffect(() => {
        if (!token)
            settokenstatus('invalid')
        check_token()
    }, [token])

    if (tokenstatus === 'loading') {
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100'>
                <FiLoader className="w-8 h-8 animate-spin text-green-800" />
            </div>
        )
    }

    if (tokenstatus === 'invalid') {
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100 p-4'>
                <div className='bg-white flex flex-col items-center text-center gap-4 border border-gray-300 rounded-lg p-8 max-w-md shadow-sm'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className='text-xl font-bold text-gray-900'>Invalid or Expired Link</h1>
                    <p className="text-sm text-gray-600">This password reset link is no longer valid. Links expire after 15 minutes for security.</p>
                    <button 
                        onClick={() => router.push('/forgot-password')}
                        className="mt-2 p-3 bg-green-800 text-white font-bold rounded-md w-full hover:bg-green-900 transition-colors cursor-pointer"
                    >
                        Request New Link
                    </button>
                </div>
            </div>
        )
    }

    function set_toast(msg: string, option: number) {
        if (!option) {
            toast.error(msg, {
                style: {
                    background: "#333",
                    color: "#fff"
                }
            })
        } else {
            toast.success(msg, {
                style: {
                    background: "#333",
                    color: "#fff"
                }
            })
        }
    }

    async function send_button_handler() {
        if (loading)
            return
        setloading(true)
        try {
            const response = await fetch('http://localhost:3001/auth/reset-password', {
                method: 'PATCH',
                headers: {
                    'content-type': 'application/json'
                },
                body: JSON.stringify({ password })
            })
            const data = await response.json()
            if (!response.ok) {
                console.log(data.message)
                setloading(false)
                set_toast(data.message, 0)
                return
            }
            setloading(false)
            set_toast(data.message, 1)
            router.push('/login')
        } catch(error) {
            setloading(false)
            console.log(error)
        }
    }

    return (
        <div className='flex justify-center items-center min-h-screen w-full bg-gray-100'>
            <div className='bg-white flex flex-col items-center justify-center gap-10 border-2 border-gray-300 rounded p-8 w-120'>
                <div className="flex flex-col gap-4 w-full">
                    <div className="text-center">
                        <h1 className='text-3xl font-bold text-green-800'>Please enter your new password</h1>
                    </div>
                    {/* Password */}
                    <p className="text-sm font-bold text-gray-500">Password</p>
                    <div className="relative flex items-center">
                        <FiPhone className="w-5 h-5 text-gray-400 absolute left-3" />
                        <input
                            className='py-3 pr-3 pl-10 text-sm text-black outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-800'
                            type="text" 
                            placeholder='0000000000'
                            onChange={(e) => {setpassword(e.target.value)}}
                        />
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
    )

}