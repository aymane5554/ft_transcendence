import Image from 'next/image';
import Logo from '@/public/logo.png';

export default function SideLogo()
{
    return (
        <div className='min-h-44 min-w-full flex items-center justify-center cursor-pointer select-none ml-20'>
            <Image src={Logo} alt='logo' width={60} height={60} />
            <p className='flex-1 text-primary font-bold text-2xl '>PHARMINFO</p>
        </div>
    );
}