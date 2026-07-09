import Link from "next/link"

export default function NavLink({ name, link, icon: Icon }: { name: string, link: string, icon: any })
{
    return (
        <Link className={`flex justify-start items-center rounded-xl
            w-3/4 p-4 min-h-16 text-m text-gray-600 hover:bg-[#85f8c4] gap-2 text-xl
            hover:text-[#006948] transition-colors duration-300 ease-in-out`} href={link}><Icon className='mr-5' size={20} /><span>{name}</span></Link>
    )
}