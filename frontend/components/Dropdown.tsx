import { motion, AnimatePresence } from 'framer-motion';
import { HiCheck, HiChevronDown } from 'react-icons/hi2';
import { useState, useRef } from 'react';
import { inter } from '@/app/fonts';
import { useEffect } from 'react';


export default function DropDown({option, selected, setSelected, className=''} : { option: string[], selected: string, setSelected: (v: string) => void, className?: string})
{
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
          if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
            setDropdownOpen(false);
          }
        }
        function handleKeyDown(e: KeyboardEvent) {
          if (e.key === "Escape") setDropdownOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
          document.removeEventListener("mousedown", handleClickOutside);
          document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className={`${inter.className} ${ className ? className :
                'w-full flex items-center justify-between border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-(--tertiary)/30 focus:border-(--tertiary) disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors' }
                ${dropdownOpen ? 'ring-2 ring-(--tertiary)/30 border-(--tertiary)' : ''}
            `}
            >
            <span>{selected}</span>
            <HiChevronDown
                size={18}
                className={`text-gray-400 transition-transform duration-200 ${
                dropdownOpen ? 'rotate-180' : ''
                }`}
            />
            </button>

            <AnimatePresence>
            {dropdownOpen && (
                <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-y-auto max-h-50 py-1"
                >
                {option.map((opt) => (
                    <button
                    key={opt}
                    type="button"
                    onClick={() => {
                        setSelected(opt);
                        setDropdownOpen(false);
                    }}
                    className={`${inter.className} w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors cursor-pointer ${
                        opt === selected ? 'text-(--tertiary) font-semibold' : 'text-gray-700'
                    }`}
                    >
                    {opt}
                    {opt === selected && <HiCheck size={16} />}
                    </button>
                ))}
                </motion.div>
            )}
            </AnimatePresence>
        </div>
    )
}