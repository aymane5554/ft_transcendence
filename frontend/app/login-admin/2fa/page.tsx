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
		async function sendCode() {
			try {
				const firstResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
				if (firstResponse.ok) {
					router.push('/admin')
					return
				}
				const secondResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-2fa-token`, { credentials: 'include' })
				if (!secondResponse.ok) {
					router.push('/login-admin')
					return
				}
				settokenstatus('valid')
			} catch (error) {}
		}
		sendCode()
	}, [])

	async function onCompleteHandle() {
		try {
			const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-2fa-code?code=${code}`, {
				method: 'GET',
				headers: {'content-type': 'application/json'},
				credentials: 'include'
			})
			const data = await response.json()
			if (!response.ok)
				return set_toast(data.message, 0)
			set_toast(data.message, 1)
			router.push('/admin')
		} catch(error) {
			console.log(error)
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
			<div className={`flex items-center justify-center min-h-screen pb-80 w-full bg-gray-100 ${inter.className}`}>
				<div className="p-8 sm:p-10 mx-4 max-w-md w-full text-center">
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
							className="flex justify-center gap-2 sm:gap-4"
							value={ code }
							onChange={ (value) => setCode(value) }
							onComplete={onCompleteHandle}>
							{[0, 1, 2, 3, 4, 5].map((index) => (
								<PinInput.Slot 
									key={index}
									index={index} 
									className="
										w-11 h-14 sm:w-14 sm:h-16 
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