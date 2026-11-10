'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { nls, nls_type } from './nls';
import { useRouter } from 'next/navigation';
import { set_toast } from '@/utils/toast';
import { useEffect, useState } from 'react';
import { admin_nls } from '@/app/admin/nls';

const Paths = [
  "admin"
];

export default function MobileBottomNav({route} : {route: string}) {
    const pathname = usePathname();
    const router = useRouter();
    const [links, setLinks] = useState<nls_type[]>(nls)
    
    useEffect(() => {
        const arr = pathname.split("/");
        if (arr.some((seg) => Paths.includes(seg))){
            setLinks(admin_nls);
        }
    }, [])

    return (
        <nav
            className="md:hidden fixed left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-sm
                       bg-[#F3F4F5] border border-gray-200 rounded-full shadow-lg
                       flex items-center justify-around px-2 py-2"
            style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
            {links.map(l => {
                const Icon = l.icon;
                const isActive = l.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(l.href);

                return (
                    <Link key={l.name} href={l.href} aria-label={l.name} className="flex-1 flex justify-center">
                        <motion.div
                            whileTap={{ scale: 0.88 }}
                            className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-300 ease-in-out
                                ${isActive ? 'bg-(--tertiary) text-white' : 'text-gray-500'}`}
                        >
                            <Icon size={20} />
                        </motion.div>
                    </Link>
                );
            })}

            <button aria-label="Logout" className="flex-1 flex justify-center"
                onClick={async () =>{
                    try{
                        const response = await fetch(`${process.env.NEXT_PUBLIC_AUTH_BACKEND_URL}/auth/logout`, {credentials: 'include'});
                        if (!response.ok)
                        {
                            const res = await response.json()
                            set_toast(res.message, 0);
                        }
                        else
                            router.push(route);
                    }catch(err: any)
                    {
                        set_toast("Somthing Went Wrong", 0);
                    }
                }}>
                <motion.div
                    whileTap={{ scale: 0.88 }}
                    className="flex items-center justify-center w-10 h-10 rounded-full text-gray-500 hover:text-red-700 transition-colors duration-300 ease-in-out"
                >
                    <LogOut size={20} />
                </motion.div>
            </button>
        </nav>
    );
}