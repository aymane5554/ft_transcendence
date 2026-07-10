import Image from 'next/image';
import Logo from '@/components/Logo';

export default function SideLogo()
{
    return (
        <div className='min-h-44 min-w-full flex items-center justify-center cursor-pointer select-none'>
            <Logo className='ml-15' width={80} height={80}/>
            <p className='flex-1 text-[#006948] font-bold text-3xl '>Pharmap</p>
        </div>
    );
}