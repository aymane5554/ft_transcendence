"use client"

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiUser, FiArrowRight, FiPhone, FiLoader, FiAlertCircle } from "react-icons/fi"
import { poppins, inter } from '@/app/fonts'
import { set_toast } from '../../../utils/toast'
import { moroccoRegions } from "@/tools/regions"
import DropDown from "@/components/Dropdown"
import { FaStaffSnake } from "react-icons/fa6";
import { FaCircleNotch } from "react-icons/fa"

export default function Onbroarding() {
    
    const router = useRouter()
    const [phone_number, setphonenumber] = useState<string>('')
    const [role, setrole] = useState<string>('')
    const [loading, setloading] = useState<boolean>(false)
    const [tokenstate, settokenstate] = useState<'valid' | 'invalid' | 'loading'>('loading')
    const [regions, setRegions] = useState<string[]>(Array.from(moroccoRegions.keys()))
    const [region, setRegion] = useState<string>(regions[0])
    const [cities, setCities] = useState<string[]>(moroccoRegions.get(region)!)
    const [city, setCity] = useState<string>(cities[0])

    useEffect(() => {
        setCities(moroccoRegions.get(region)!)
    }, [region])

    useEffect(() => {
        setCity(cities[0])
    }, [cities])

    useEffect(()=> {
        async function verify_token() {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-onbroading-token`, { credentials: 'include' })
                if (response.ok)
                    settokenstate('valid')
                else
                    settokenstate('invalid')
            } catch {
                settokenstate('invalid')
                set_toast("Somehing went wrong", 0)
            }
        }
        verify_token()
    }, [])

    function validate() {
        if (!phone_number.trim()) {
            set_toast("Phone number is required", 0)
            return false
        }
        const phone_regex = /^\d{10}$/
        if (!phone_regex.test(phone_number.trim())) {
            set_toast("Phone number is not valid", 0)
            return false
        }
        return true
    }

    async function send_button_handler() {
        if (loading)
            return
        if (!validate())
            return
        try {
            setloading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/onbroading`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ phone_number: phone_number.trim(), role, region, city })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            set_toast(data.message, 1)
            router.push('/')
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setloading(false)
        }
    }

    if (tokenstate === 'loading')
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100 w-full'>
                <FiLoader className="w-8 h-8 animate-spin text-green-700" />
            </div>
        )

    if (tokenstate === 'invalid')
        return (
            <div className={`flex justify-center items-center w-full min-h-screen bg-gray-100 p-4 ${inter.className}`}>
                <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-6 sm:p-10 w-full max-w-160 mb-10 sm:mb-0'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className={`text-xl font-bold text-center text-(--tertiary) ${poppins.className}`}>
                        Onboarding token is expired or invalid
                    </h1>
                    <p className="text-sm text-center text-gray-600">
                        Onboarding token is either expired or no longer valid. Try registering using Google again.
                    </p>
                    <button
                        onClick={() => router.push('/register')}
                        className="mt-2 p-3 bg-(--tertiary) text-white font-bold rounded-md w-full hover:opacity-80 transition-opacity cursor-pointer"
                    >
                        REGISTER AGAIN
                    </button>
                </div>
            </div>
        )

    return (
        <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-gray-100 md:bg-white flex flex-col items-center justify-center gap-5 rounded-4xl md:border-2 border-gray-300 p-10 w-160 mb-10 sm:mb-0'>
                <div className="flex flex-col gap-4 w-full">
                    <div className="text-center">
                        <h1 className={`text-3xl font-bold text-(--tertiary) ${poppins.className}`}>Please fill out the form</h1>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                        <p className="text-sm font-bold text-gray-500">Phone Number</p>
                        <div className="relative flex items-center">
                            <FiPhone className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black outline-none rounded-xl border border-gray-300 w-full font-inter focus:border-green-700'
                                type="text"
                                placeholder='0000000000'
                                onChange={(e) => {setphonenumber(e.target.value)}}
                            />
                        </div>
                        <div className="flex gap-3 w-full">
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="block text-sm font-semibold text-gray-500">Region</label>
                                <DropDown option={Array.from(moroccoRegions.keys())} selected={region} setSelected={setRegion} />
                            </div>
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className="block text-sm font-semibold text-gray-500">City</label>
                                <DropDown option={cities} selected={city} setSelected={setCity} />
                            </div>
                        </div>
                        <p className="text-sm font-bold text-gray-500">Create account as:</p>
                        <div className="flex items-center justify-center bg-gray-100 rounded-xl p-1 w-full">
                            <button
                                type="button"
                                onClick={() => setrole('client')}
                                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'client' ? 'bg-white  shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                <FiUser className="w-4 h-4" />
                                Client
                            </button>
                            <button
                                type="button"
                                onClick={() => setrole('pharmacy')}
                                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'pharmacy' ? 'bg-white  shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                <FaStaffSnake className="w-4 h-4" />
                                Pharmacy
                            </button>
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
    )

}