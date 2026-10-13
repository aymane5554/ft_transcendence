'use client';
import LogoIcon from '@/public/logo.png';
import Image from 'next/image';
import { poppins } from '../../app/fonts';
import { useRouter } from 'next/navigation';

export default function MobileTopBar() {
    const router = useRouter();

    return (
        <div className={`flex md:hidden items-center gap-1.5 bg-[#F3F4F5] px-4 py-2 sticky top-0 z-40 select-none ${poppins.className}`} onClick={() => { router.push('/')}}>
            <Image src={LogoIcon} alt='logo' width={28} height={28} />
            <p className="text-(--tertiary) font-bold text-base">PHARMINFO</p>
        </div>
    );
}