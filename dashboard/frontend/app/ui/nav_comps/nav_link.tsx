"use client"; // Required in Next.js App Router for Framer Motion

import Link from "next/link"
import { motion } from "framer-motion"

export default function NavLink({ name, link, icon: Icon }: { name: string, link: string, icon: any }) {
    return (
        <Link href={link} className="w-3/4 block">
            <motion.div
                whileHover={{ scale: 1.10, x: 4 }}
                whileTap={{ scale: 0.97 }}
                className={`flex justify-start items-center rounded-xl p-4 min-h-16 text-gray-600 hover:bg-[#85f8c4] gap-2 text-xl hover:text-[#006948] transition-colors duration-300 ease-in-out font-bold`}
            >
                <motion.div
                    whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.4 }}
                >
                    <Icon className='mr-5' size={22} />
                </motion.div>
                <span>{name}</span>
            </motion.div>
        </Link>
    )
}