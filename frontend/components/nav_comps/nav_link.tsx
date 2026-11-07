"use client";
import Link from "next/link"
import { motion } from "framer-motion"

export default function NavLink({
    name,
    link,
    icon: Icon,
    onClick,
    className = "w-3/4",
}: {
    name: string,
    link: string,
    icon: any,
    onClick?: () => void,
    className?: string,
}) {
    return (
        <Link href={link} className={`${className} block`} onClick={onClick} prefetch={false}>
            <motion.div
                whileHover={{ scale: 1.10, x: 4 }}
                whileTap={{ scale: 0.97 }}
                className={`flex justify-start items-center rounded-xl p-4 min-h-16 text-gray-600 hover:bg-emerald-100 gap-2 text-l hover:text-emerald-900 transition-colors duration-300 ease-in-out font-bold`}
            >
                <Icon className='mr-5' size={22} />
                <span>{name}</span>
            </motion.div>
        </Link>
    )
}