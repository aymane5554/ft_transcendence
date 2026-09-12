import { Plus_Jakarta_Sans } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

export default function DashTile({ title, desc }: { title: string; desc: string })
{
    return (
        <div className={`w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-12 ${jakarta.className} `}>
                <div className="flex-1 w-full xl:min-w-max text-center">
                    <h1 className="text-black text-2xl sm:text-4xl md:text-5xl 2xl:text-6xl font-bold tracking-tight whitespace-normal xl:whitespace-nowrap">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-lg mt-2 sm:mt-4 xl:ml-2">
                        {desc}
                    </p>
                </div>
        </div>
    );
}