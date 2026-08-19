'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, ChartNoAxesCombined, MessagesSquare, LogOut, Pill } from 'lucide-react';
import { FaBusinessTime } from "react-icons/fa6";

const nls = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Analytics', href: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Stock', href: '/stock', icon: Pill },
  { name: 'Messages', href: '/messages', icon: MessagesSquare },
  { name: 'Schedule And Guard', href: '/schedule', icon: FaBusinessTime },
];

export default function MobileBottomNav() {
    const pathname = usePathname();

    return (
        <nav
            className="md:hidden fixed left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-sm
                       bg-[#F3F4F5] border border-gray-200 rounded-full shadow-lg
                       flex items-center justify-around px-2 py-2"
            style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
            {nls.map(l => {
                const Icon = l.icon;
                const isActive = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);

                return (
                    <Link key={l.name} href={l.href} aria-label={l.name} className="flex-1 flex justify-center">
                        <motion.div
                            whileTap={{ scale: 0.88 }}
                            className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-300 ease-in-out
                                ${isActive ? 'bg-primary text-white' : 'text-gray-500'}`}
                        >
                            <Icon size={20} />
                        </motion.div>
                    </Link>
                );
            })}

            <button aria-label="Logout" className="flex-1 flex justify-center">
                <motion.div
                    whileTap={{ scale: 0.88 }}
                    className="flex items-center justify-center w-10 h-10 rounded-full text-gray-500 hover:text-red-500 transition-colors duration-300 ease-in-out"
                >
                    <LogOut size={20} />
                </motion.div>
            </button>
        </nav>
    );
}