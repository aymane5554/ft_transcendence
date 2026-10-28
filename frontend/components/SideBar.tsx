'use client';
import NavLink from './nav_comps/nav_link';
import Logo from './nav_comps/Logo';
import { motion } from 'framer-motion';
import { poppins } from '../app/fonts';
import { LogOut } from 'lucide-react';
import { nls, nls_type } from './nav_comps/nls';
import { useRouter, usePathname } from 'next/navigation';
import { set_toast } from '@/utils/toast';
import { useEffect, useState } from 'react';
import { admin_nls } from '@/app/admin/nls';


const Paths = [
  "admin"
];

export default function SideBar({route} : {route: string})
{
    const router = useRouter();
    const path = usePathname();
    const [links, setLinks] = useState<nls_type[]>([])

    useEffect(() => {
        const arr = path.split("/");
        if (arr.some((seg) => Paths.includes(seg))){
            setLinks(admin_nls);
        }
        else
            setLinks(nls);
    }, [])


    return (
        <nav className={`hidden md:flex bg-[#F3F4F5] h-screen sticky top-0 min-w-75 w-75 md:flex-col justify-center items-center ${poppins.className}`}>
            <Logo className="flex items-center justify-center h-25 my-5 -ml-5" />
            <div className='flex flex-1 flex-col items-center justify-center min-w-full gap-4.5 mt-2'>
                {links.map(l => (
                    <NavLink key={l.name} name={l.name} icon={l.icon} link={l.href} />
                ))}
                <motion.button
                    whileHover={{ scale: 1.10, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex justify-start items-center rounded-xl
                    w-3/4 p-4 min-h-16 text-m text-gray-600 hover:bg-red-800 gap-2
                    hover:text-white transition-colors duration-300 ease-in-out mt-auto mb-10 font-bold
                    cursor-pointer `}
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
                    }}
                >
                    <LogOut className='mr-4' size={22} />
                    <span>Logout</span>
                </motion.button>
            </div>
        </nav>
    );
}