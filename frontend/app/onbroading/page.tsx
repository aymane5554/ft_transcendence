"use client"

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiUser, FiArrowRight, FiPhone, FiPlusCircle, FiLoader, FiAlertCircle } from "react-icons/fi"
import { poppins, inter } from '../fonts'
import { set_toast } from '../../utils/toast'
import { moroccoRegions } from "@/tools/regions"
import DropDown from "@/components/Dropdown"
import { FaStaffSnake } from "react-icons/fa6";

export default function Onbroaring() {
    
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
                const response = await fetch('http://localhost:4000/auth/verify-onbroading-token', { credentials: 'include' })
                if (response.ok)
                    settokenstate('valid')
                else
                    settokenstate('invalid')
            } catch (error) {
                console.log(error)
            }
        }
        verify_token()
    }, [])

    async function send_button_handler() {
        try {
            if (loading)
                return
            setloading(true)
            const response = await fetch('http://localhost:4000/auth/onbroading', {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ phone_number, role, region, city })
            })
            const data = await response.json()
            if (!response.ok) {
                setloading(false)
                set_toast(data.message, 0)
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

    if (tokenstate === 'loading')
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100 w-full'>
                <FiLoader className="w-8 h-8 animate-spin text-green-700" />
            </div>
        )

    if (tokenstate === 'invalid')
        return (
            <div className={`flex justify-center items-center w-full min-h-screen bg-gray-100 p-4 ${inter.className}`}>
                <div className='bg-white flex flex-col items-center text-center gap-4 border border-gray-300 rounded-4xl p-10 w-160 shadow-sm'>
                    <FiAlertCircle className="w-12 h-12 text-red-600" />
                    <h1 className={`text-xl font-bold text-gray-900 ${poppins.className}`}>Onbroading token is expired or invalid</h1>
                    <p className="text-sm text-gray-600">Onbroading token is either expired or no longer valid. Try registering using google again</p>
                    <button 
                        onClick={() => router.push('/register')}
                        className="mt-2 p-3 bg-green-700 text-white font-bold rounded-md w-full hover:bg-green-900 transition-colors cursor-pointer"
                    >
                        register again
                    </button>
                </div>
            </div>
        )

    return (
        <div className={`flex justify-center items-center min-h-screen w-full bg-gray-100 ${inter.className}`}>
            <div className='bg-white max-[600px]:bg-gray-100 flex flex-col items-center justify-center gap-10 border-2 max-[600px]:border-none border-gray-300 rounded p-8 w-160'>
                <div className="flex flex-col gap-4 w-full">
                    <div className="text-center">
                        <h1 className={`text-3xl font-bold text-green-700 ${poppins.className}`}>Please fill the form</h1>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                        {/* Phone number */}
                        <p className="text-sm font-bold text-gray-500">Phone Number</p>
                        <div className="relative flex items-center">
                            <FiPhone className="w-5 h-5 text-gray-400 absolute left-3" />
                            <input
                                className='py-3 pr-3 pl-10 text-sm text-black outline-none rounded-md border border-gray-300 w-full font-inter focus:border-green-700'
                                type="text" 
                                placeholder='0000000000'
                                onChange={(e) => {setphonenumber(e.target.value)}}
                            />
                        </div>
                        <div className="flex gap-3 w-full">
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>Region</label>
                                <DropDown option={Array.from(moroccoRegions.keys())} selected={region} setSelected={setRegion} />
                            </div>
                            <div className="flex flex-col gap-1.5 flex-1">
                                <label className={`block text-sm font-semibold text-gray-500 ${poppins.className}`}>city</label>
                                <DropDown option={cities} selected={city} setSelected={setCity} />
                            </div>
                        </div>
                        {/* Role */}
                        <p className="text-sm font-bold text-gray-500">Create account as:</p>
                        <div className="flex items-center justify-center bg-gray-100 rounded-xl p-1 w-full">
                            <button
                                type="button"
                                onClick={() => setrole('client')}
                                className={`${poppins.className} flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'client' ? 'bg-white text-green-700 shadow-sm text-primary' : 'text-gray-500'
                                }`}
                            >
                                <FiUser className="w-4 h-4" />
                                client
                            </button>
                            <button
                                type="button"
                                onClick={() => setrole('pharmacy')}
                                className={`${poppins.className} flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer w-full ${
                                role === 'pharmacy' ? 'bg-white text-green-700 shadow-sm text-primary' : 'text-gray-500'
                                }`}
                            >
                                <FaStaffSnake className="w-4 h-4" />
                                pharmacy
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
    )

}