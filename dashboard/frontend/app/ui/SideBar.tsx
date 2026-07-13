'use client';
import NavLink from './nav_comps/nav_link';
import { LayoutDashboard, ChartNoAxesCombined, MessagesSquare, LogOut, Pill } from 'lucide-react';
import { FaBusinessTime } from "react-icons/fa6";
import Logo from './nav_comps/Logo';
import { motion } from 'framer-motion';
import { jakarta } from './fonts';

const nls = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Analytics', href: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Manage Products', href: '/manage_products', icon: Pill },
  { name: 'Messages', href: '/messages', icon: MessagesSquare },
  { name: 'Schedule And Guard', href: '/schedule', icon: FaBusinessTime },
];

export default function SideBar()
{
    return (
        <nav className={`bg-[#F3F4F5] h-screen sticky top-0 w-80 flex flex-col ${jakarta.className}`}>
            <Logo />
            <div className='flex flex-1 flex-col items-center justify-center min-w-full gap-4.5 mt-2'>
                {nls.map(l => (
                    <NavLink key={l.name} name={l.name} icon={l.icon} link={l.href} />
                ))}
                <motion.button
                    whileHover={{ scale: 1.10, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex justify-start items-center rounded-xl
                    w-3/4 p-4 min-h-16 text-m text-gray-600 hover:bg-tertiary gap-2
                    hover:text-white transition-colors duration-300 ease-in-out mt-auto mb-10 font-bold`}
                >
                    <motion.div
                        whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                        transition={{ duration: 0.4 }}
                    >
                        <LogOut className='mr-4' size={22} />
                    </motion.div>
                    <span>Logout</span>
                </motion.button>
            </div>
        </nav>
    );
}