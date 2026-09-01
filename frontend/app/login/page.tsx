"use client"

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiMail, FiArrowRight, FiLoader, FiEye, FiEyeOff } from "react-icons/fi"
import { FcGoogle } from 'react-icons/fc'
import { toast } from 'react-toastify'
import { Logo } from '../../components/logo'
import { poppins, inter } from '../fonts'


export default function Login() {
    
    const router = useRouter()

    const [email, setemail] = useState<string>('')
    const [password, setpassword] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [showpassword, setshowpassword] = useState<boolean>(false)

    useEffect(()=> {
        async function verify_token() {
            try {
                const response = await fetch('http://localhost:4000/auth/verify-token', { credentials: 'include' })
                const data = await response.json()
                if (response.ok) {
                    set_toast('You are already signed in', 0)
                    router.push('/home')
                }
                set_toast(data.message, 0)
            } catch (error) {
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

    async function login_handler() {
        try {
            if (loading)
                return
            setloading(true)
            const response = await fetch('http://localhost:4000/auth/login', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({email, password})
            })
            const data = await response.json()
            if (!response.ok) {
                console.log(data.message)
                setloading(false)
                set_toast(data.message, 0)
                console.log('kdsfkdsgfjkhsdag')
                return
            }
            setloading(false)
            set_toast(data.message, 1)
            router.push('/home')
        } catch(error) {
            setloading(false)
            console.log(error)
        }
    }

    return (
        <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-5 border-2 rounded-4xl max-[600px]:border-none border-gray-300 rounded p-10 w-140'>
                <Logo width={70} height={70}/>
                <div className="text-center">
                    <h1 className={`text-3xl text-green-700 font-bold text-gray-900 ${poppins.className}`}>Welcome Back</h1>
                    <p className="mt-2 text-sm text-gray-600">Sign in to manage your prescriptions and wellness.</p>
                </div>
                <div className="flex flex-col gap-4 w-full">
                    {/* Email */}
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
                    {/* Password */}
                    <div className="flex flex-col gap-1.5 w-full mt-0">
                        <div className="flex justify-between items-center w-full">
                            <p className="text-sm font-bold text-gray-500">Password</p>
                            <Link href="/forgot-password" className="text-sm text-green-700 font-bold hover:underline cursor-pointer">Forgot Password?</Link>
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
                    <button
                        onClick={login_handler}
                        className={`group flex items-center justify-center gap-2 p-3 rounded-md bg-green-700 text-white text-base font-bold w-full transition-all shadow-sm 
                            ${loading ? 'opacity-70' : 'hover:bg-green-800 cursor-pointer'}`} 
                    >
                        {loading ? (
                            <>
                                <span>LOGIN</span>
                                <FiLoader className="w-5 h-5 animate-spin" />
                            </>
                        ) : (
                            <>
                                <span>LOGIN</span>
                                <FiArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                    <div className="flex items-center w-full my-2">
                        <div className="flex-grow border-t border-gray-300"></div>
                        <span className="px-3 text-xs font-semibold text-gray-400 uppercase">OR</span>
                        <div className="flex-grow border-t border-gray-300"></div>
                    </div>
                    <button className='flex items-center justify-center gap-2 p-3 rounded-md border border-gray-300 bg-white text-gray-700 font-bold cursor-pointer w-full hover:bg-gray-50 transition-colors shadow-sm'
                            onClick={() => { window.location.href = 'http://localhost:4000/auth/google' }}>
                        <FcGoogle className="w-5 h-5" />
                        Login with Google
                    </button>
                </div>
                <div className="flex flex-row">
                    <p className='text-gray-600 text-sm font-inter'>
                        Don't have an account?{' '}
                        <Link href="/register" className="text-green-700 font-bold cursor-pointer hover:underline">
                            Register
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}