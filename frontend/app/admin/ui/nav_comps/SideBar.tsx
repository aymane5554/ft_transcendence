'use client';
import NavLink from './nav_link';
import { LogOut } from 'lucide-react';
import Logo from './Logo';
import { motion } from 'framer-motion';
import { jakarta } from '../fonts';
import { nls } from './SideBarLinks';
import { poppins } from '../fonts';
import { setToast } from '@/tools/toast';
import { useRouter } from 'next/navigation'

export default function SideBar()
{
    const router = useRouter()

    async function logoutButton() {
        try {
            const response = await fetch('http://localhost:4500/admin/logout', { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            router.push('/login-admin')
        } catch (error) {
            console.log(error)
        }
    } 

    return (
        // hidden on mobile, flex from md up
        <nav className={`hidden md:flex bg-[#F3F4F5] h-screen sticky top-0 w-80 md:flex-col ${poppins.className}`}>
            <Logo />
            <div className='flex flex-1 flex-col items-center justify-center min-w-full gap-4.5 mt-2'>
                {nls.map(l => (
                    <NavLink key={l.name} name={l.name} icon={l.icon} link={l.href} />
                ))}
                <motion.button
                    onClick={logoutButton}
                    whileHover={{ scale: 1.10, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex justify-start items-center rounded-xl
                    w-3/4 p-4 min-h-16 text-m text-gray-600 hover:bg-tertiary gap-2
                    hover:text-white transition-colors duration-300 ease-in-out mt-auto mb-10 font-bold
                    cursor-pointer `}
                >
                    <LogOut className='mr-4' size={22} />
                    <span>Logout</span>
                </motion.button>
            </div>
        </nav>
    );
}
