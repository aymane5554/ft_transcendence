import PlusJakartaSans from 'next/font/google';
import NavLink from './nav_comps/nav_link';
import { LayoutDashboard, ChartNoAxesCombined, MessagesSquare, LogOut, Pill } from 'lucide-react';
import { Inter } from 'next/font/google';

const inter = Inter({
    subsets: ['latin'],
})

const nls = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Analytics', href: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Listed Products', href: '/listing_products', icon: Pill },
  { name: 'Messages', href: '/messages', icon: MessagesSquare },
];

export default function SideBar()
{
    return (
        <nav className={`bg-slate-100 h-screen w-1/9 flex flex-col ${inter.className}`}>
            {/* icon place */}
            <div className='min-h-36 flex items-center justify-center'>
                icon placeholder
            </div>
            <div className='flex flex-1 flex-col items-left justify-center min-w-full ml-7 gap-4.5'>
                {nls.map(l => (
                    <NavLink key={l.name} name={l.name} icon={l.icon} link={l.href} />
                ))}
                <button
                    className={`flex justify-start items-center rounded-xl
                    w-3/4 p-4 min-h-20 text-2xl font-bold text-gray-600 hover:bg-[#914441] gap-2
                    hover:text-white transition-colors duration-300 ease-in-out mt-auto mb-5`}
                >
                    <LogOut className='mr-4' size={28} />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
}