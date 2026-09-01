'use client'

import { useEffect } from 'react'
import { FiLogOut } from "react-icons/fi"
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'

export default function Home() {

    const router = useRouter()

    useEffect(()=> {
        async function verify_token() {
            const response = await fetch('http://localhost:4000/auth/verify-token', { credentials: 'include' })
            if (!response.ok)
                router.push('/login')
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


    async function logout_button() {
        try {
            const response = await fetch('http://localhost:4000/auth/logout', { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            set_toast(data.message, 1)
            router.push('/login')
        } catch(error) {

        }
    }

    return (
        <div className='h-screen w-full flex items-center justify-center'>
            <button
                onClick={logout_button}
                className="flex items-center justify-center px-4 py-2 text-3xl font-bold w-70 h-20 text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 hover:border-red-300 transition-all cursor-pointer"
            >
                <FiLogOut className="w-10 h-7" />
                Logout
            </button>
        </div>
    )

}