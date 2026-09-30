'use client'

import { useEffect } from 'react'
import { FiLogOut } from "react-icons/fi"
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { set_toast } from '../../utils/toast'

export default function Home() {

    const router = useRouter()

    useEffect(()=> {
        async function verify_token() {
            const response = await fetch('http://localhost:4000/auth/verify-token', { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                router.push('/login')
                set_toast(data.message, 0)
            }
        }
        verify_token()
    }, [])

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