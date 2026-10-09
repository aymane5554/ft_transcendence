'use client';
import NavLink from './nav_comps/nav_link';
import Logo from './nav_comps/Logo';
import { motion } from 'framer-motion';
import { poppins } from '../app/fonts';
import { LogOut } from 'lucide-react';
import { nls } from './nav_comps/nls';
import { useRouter } from 'next/navigation';
import { set_toast } from '@/lib/toast';


export default function SideBar()
{
    const router = useRouter();

    return (
        <nav className={`hidden md:flex bg-[#F3F4F5] h-screen sticky top-0 w-75 md:flex-col justify-center items-center ${poppins.className}`}>
            <Logo className="flex items-center justify-center h-25 my-5 -ml-5" />
            <div className='flex flex-1 flex-col items-center justify-center min-w-full gap-4.5 mt-2'>
                {nls.map(l => (
                    <NavLink key={l.name} name={l.name} icon={l.icon} link={l.href} />
                ))}
                <motion.button
                    whileHover={{ scale: 1.10, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex justify-start items-center rounded-xl
                    w-3/4 p-4 min-h-16 text-m text-gray-600 hover:bg-tertiary gap-2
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
                                router.push("/");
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