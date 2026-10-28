interface SearchBarProps {
    value: string;
    onChange: (e: any) => void;
    placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder }: SearchBarProps)
{
    return (<div className="relative w-full">
        <input
            type="search"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="block w-full p-2.5 pl-5 pr-5 2xl:pr-6 text-base 2xl:text-lg text-gray-900 border border-gray-200 rounded-xl bg-white focus:border-(--primary) outline-none transition-all"
        />
    </div>);
}
