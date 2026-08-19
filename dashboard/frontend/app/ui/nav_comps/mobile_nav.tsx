'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LayoutDashboard, ChartNoAxesCombined, MessagesSquare, LogOut, Pill } from 'lucide-react';
import { FaBusinessTime } from "react-icons/fa6";
import NavLink from './nav_link';
import LogoIcon from '@/components/Logo'; // the raw SVG — NOT the SideLogo wrapper
import { jakarta } from '../fonts';

const nls = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Analytics', href: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Stock', href: '/stock', icon: Pill },
  { name: 'Messages', href: '/messages', icon: MessagesSquare },
  { name: 'Schedule And Guard', href: '/schedule', icon: FaBusinessTime },
];

// composes the raw icon + text at mobile-appropriate sizes instead.
function CompactLogo() {
    return (
        <div className="flex items-center gap-1.5 shrink-0 select-none">
            <LogoIcon width={26} height={26} />
            <p className="text-primary font-bold text-base">Pharmap</p>
        </div>
    );
}

export default function MobileNav() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className={`flex md:hidden items-center justify-between bg-[#F3F4F5] px-3 py-2 sticky top-0 z-40 ${jakarta.className}`}>
                <CompactLogo />
                <button
                    onClick={() => setOpen(true)}
                    aria-label="Open menu"
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-tertiary hover:text-white transition-colors duration-300 shrink-0"
                >
                    <Menu size={20} />
                </button>
            </div>

            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(false)}
                            className="fixed inset-0 bg-black/40 z-50 md:hidden"
                        />
                        <motion.nav
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'tween', duration: 0.3, ease: 'easeInOut' }}
                            className={`fixed top-0 left-0 h-screen w-64 max-w-[75vw] bg-[#F3F4F5] z-50 flex flex-col overflow-hidden md:hidden ${jakarta.className}`}
                        >
                            <div className="flex items-center justify-between px-3 py-2 shrink-0">
                                <CompactLogo />
                                <button
                                    onClick={() => setOpen(false)}
                                    aria-label="Close menu"
                                    className="p-1.5 rounded-lg text-gray-600 hover:bg-tertiary hover:text-white transition-colors duration-300 shrink-0"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="flex flex-1 flex-col items-center justify-center min-w-full gap-3 mt-2">
                                {nls.map(l => (
                                    <NavLink
                                        key={l.name}
                                        name={l.name}
                                        icon={l.icon}
                                        link={l.href}
                                        onClick={() => setOpen(false)}
                                        className="w-[85%]"
                                    />
                                ))}
                                <motion.button
                                    whileHover={{ scale: 1.10, x: 4 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => setOpen(false)}
                                    className="flex justify-start items-center rounded-xl w-[85%] p-4 min-h-16 text-m text-gray-600 hover:bg-tertiary gap-2 hover:text-white transition-colors duration-300 ease-in-out mt-auto mb-10 font-bold cursor-pointer"
                                >
                                    <LogOut className='mr-4' size={22} />
                                    <span>Logout</span>
                                </motion.button>
                            </div>
                        </motion.nav>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}