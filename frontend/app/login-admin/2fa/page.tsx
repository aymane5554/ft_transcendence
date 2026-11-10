'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { set_toast } from '@/utils/toast'
import { poppins, inter } from '../../../tools/fonts'
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { PinInput } from "@/components/base/input/pin-input";
import { FiLoader } from "react-icons/fi"

export default function twofaPage() {

	const router = useRouter()

	const [code, setCode] = useState<string>('')
    const [tokenstatus, settokenstatus] = useState<'valid' | 'loading'>('loading')

	useEffect(() => {
		async function verifyTokens() {
			try {
				const firstResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
				if (firstResponse.ok) {
					router.push('/admin/users')
					return
				}
				const secondResponse = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-2fa-token`, { credentials: 'include' })
				if (!secondResponse.ok) {
					router.push('/login-admin')
					return
				}
				settokenstatus('valid')
			} catch {
                set_toast("Somehing went wrong", 0)
				router.push('/login-admin')
			}
		}
		verifyTokens()
	}, [])

	async function onCompleteHandle() {
		try {
			const params = new URLSearchParams()
			params.append("code", code)
			const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/verify-2fa-code?${params.toString()}`, { credentials: 'include' })
			const data = await response.json()
			if (!response.ok)
				return set_toast(data.message ?? "Something went wrong", 0)
			set_toast(data.message, 1)
			router.push('/admin/users')
        } catch {
            set_toast('Something went wrong', 0)
		}
	}

    if (tokenstatus === 'loading') {
        return (
            <div className='flex justify-center items-center min-h-screen bg-gray-100 w-full'>
                <FiLoader className="w-8 h-8 animate-spin text-green-700" />
            </div>
        )
    }

	return (
		<div className={`flex items-center justify-center min-h-screen pb-40 w-full bg-gray-100 ${inter.className}`}>
			<div className="p-4 sm:p-10 mx-4 max-w-md w-full text-center">
				<PinInput size="md">
					<PinInput.Label className={`text-2xl sm:text-3xl font-extrabold text-(--tertiary) mb-2 block ${poppins.className}`}>
						Verification Code
					</PinInput.Label>
					<p className="text-gray-500 text-sm sm:text-base mb-8">
						Enter the 6-digit code that was sent to your email.
					</p>
					<PinInput.Group
						maxLength={6}
						pattern={REGEXP_ONLY_DIGITS}
						className="flex justify-center gap-2 w-full"
						value={code}
						onChange={(value) => setCode(value)}
						onComplete={onCompleteHandle}>
						{[0, 1, 2, 3, 4, 5].map((index) => (
							<PinInput.Slot
								key={index}
								index={index}
								className="
									flex-1 min-w-0 max-w-14 h-14 sm:h-16
									text-xl sm:text-3xl font-bold text-(--tertiary)
									bg-gray-50 border-2 border-gray-200 rounded-xl
								"
							/>
						))}
					</PinInput.Group>
				</PinInput>
			</div>
		</div>
	)

}