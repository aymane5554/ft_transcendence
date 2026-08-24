interface SearchBarProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder }: SearchBarProps)
{
    return (<div className="relative w-full">
        <div className="absolute inset-y-0 right-0 flex items-center pr-5 pointer-events-none">
            <svg
                aria-hidden="true"
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
            </svg>
        </div>
        <input
            type="search"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="block w-full p-4 pl-5 pr-6 2xl:pr-16 text-base 2xl:text-lg text-gray-900 border border-gray-200 rounded-4xl bg-white focus:border-primary outline-none transition-all"
        />
    </div>);
}