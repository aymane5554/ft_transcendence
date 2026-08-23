'use client';
import LogoIcon from '../../../../components/logo';
import { jakarta } from '../fonts';

export default function MobileTopBar() {
    return (
        <div className={`flex md:hidden items-center gap-1.5 bg-[#F3F4F5] px-4 py-2 sticky top-0 z-40 select-none ${jakarta.className}`}>
            <LogoIcon width={26} height={50} />
            <p className="text-primary font-bold text-base">Pharmap</p>
        </div>
    );
}
