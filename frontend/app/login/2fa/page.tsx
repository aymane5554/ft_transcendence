'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FiLock, FiMail, FiArrowRight, FiLoader, FiEye, FiEyeOff } from "react-icons/fi"
import { FcGoogle } from 'react-icons/fc'
import { set_toast } from '../../../utils/toast'
import { Logo } from '../../../components/logo'
import { poppins, inter } from '../../fonts'
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { PinInput } from "@/components/base/input/pin-input";
import { send } from 'process'

export default function twofaPage() {

	const router = useRouter()

	const [code, setCode] = useState<string>('')

	useEffect(() => {
		async function sendCode() {
			try {
				const response = await fetch('http://localhost:4000/auth/send-2fa-code', { credentials: 'include' })
				const data = await response.json()
				if (!response.ok) {
					set_toast(data.message, 0)
					return
				}
			} catch (error) {
				console.log(error)
			}
		}
		sendCode()
	}, [])

	async function onCompleteHandle() {
		try {
			const response = await fetch('http://localhost:4000/auth/verify-2fa', {
				method: 'POST',
				headers: {'content-type': 'application/json'},
				credentials: 'include',
				body: JSON.stringify({ code })
			})
			const data = await response.json()
			if (!response.ok) {
				set_toast(data.message, 0)
				return
			}
			set_toast(data.message, 1)
			router.push('/home')
		} catch(error) {
			console.log(error)
		}
	}

	return (
		<div className={`flex items-center justify-center min-h-screen pb-80 w-full bg-gray-100 ${inter.className}`}>
			<div className="p-8 sm:p-10 mx-4 max-w-md w-full text-center">
				<PinInput size="md">
					<PinInput.Label className={`text-2xl sm:text-3xl font-extrabold text-green-700 mb-2 block ${poppins.className}`}>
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
									text-xl sm:text-3xl font-bold text-green-700 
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