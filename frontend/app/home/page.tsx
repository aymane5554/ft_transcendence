'use client'

import { useEffect } from 'react'
import { FiLogOut } from "react-icons/fi"
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'

export default function Home() {

    const router = useRouter()

    useEffect(()=> {

        async function verify_token() {
            const response = await fetch('http://localhost:4000/auth/home', {
                credentials: 'include'
            })
            if (!response.ok)
                router.push('/login')
        }
        verify_token()

    }, [])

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

    async function logout_button() {
        try {
            const response = await fetch('http://localhost:4000/auth/logout', {
                method: 'POST',
                credentials: 'include'
            })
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
        <button
            onClick={logout_button}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold w-50 text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 hover:border-red-300 transition-all cursor-pointer"
        >
            <FiLogOut className="w-5 h-5" />
            <span>Logout</span>
        </button>
    )

}