'use client'
import { useEffect } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { set_toast } from "@/utils/toast";

export default function Errortoast()
{
    const param = useSearchParams();
    const path = usePathname();
    const router = useRouter();

    useEffect(() => {
        const error = param.get("error");
        if (error)
        {
            set_toast(error, 0);
            router.replace(path);
        }
    }, [router, path, param]);

    return null;
}