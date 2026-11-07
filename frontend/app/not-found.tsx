import Link from "next/link";
import { inter, poppins } from "./fonts";
import { TbHomeMove } from "react-icons/tb";


export default function NotFound(){
    return (<div className="w-full h-full flex justify-center items-center flex-col gap-2">
        <h1 className={`${poppins.className} text-(--tertiary) text-7xl font-bold`}>404 NOT FOUND</h1>
        <p className={`text-primary ${inter.className} text-sm text-gray-200`}>The Page You Are Looking For Does Not Exist</p>
        <Link href={'/'} prefetch={false} className="flex gap-2 items-center hover:text-(--tertiary) font-semibold"><TbHomeMove />HOME</ Link>
    </div>)
}