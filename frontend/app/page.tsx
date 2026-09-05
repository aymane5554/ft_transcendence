'use client';
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useEffect } from "react";
import { set_toast } from "@/lib/toast";

export default function Home() {

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
      const errorMsg = searchParams.get('error');
      
      if (errorMsg) {
          set_toast(errorMsg, 0); 
          
          const currentParams = new URLSearchParams(searchParams.toString());
          currentParams.delete('error');
          const newUrl = currentParams.toString() ? `${pathname}?${currentParams.toString()}` : pathname;
          
          router.replace(newUrl, { scroll: false });
      }
  }, [searchParams, pathname, router]);

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <Link href="/dashboard" className="text-white"> <span>dashboard</span></Link>
    </div>
  );
}
