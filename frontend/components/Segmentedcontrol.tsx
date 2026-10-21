import { poppins } from '@/app/fonts'

export default function Segmentedcontrol ({options, selected, setSelected, className=''} : { options: string[], selected: string, setSelected: (v: string) => void, className?: string}) 
{
    return (
        <div className="flex bg-gray-100 rounded-xl p-1 w-fit flex-wrap">
            {options.map((opt) => (<button
                key={opt}
                onClick={() => setSelected(opt)}
                className={`${poppins.className} ${ className ? className :
                    'px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer' } ${
                    selected === opt ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                }`}
                >
                {opt}
            </button>))}
        </div>
    );
}