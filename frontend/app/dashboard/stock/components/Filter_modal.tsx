'use client';
import { set_toast } from '@/lib/toast';
import { useState, useRef, useEffect } from 'react';
import { jakarta, inter } from '@/app/fonts';
import { HiOutlineXMark } from 'react-icons/hi2';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiCheck, HiChevronDown } from 'react-icons/hi2';

const sortOpt = ['Name', 'Manefacturer', 'Category', 'Price']

export default function Filtermodal({
  filtermodal,
  setFiltermodal,
}: {
  filtermodal: boolean;
  setFiltermodal: (v: boolean) => void;
}) {

    const [sort, setSort] = useState("Name");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    function resetAndClose() {
        setFiltermodal(false);
     }
    useEffect(() => {
        if (!dropdownOpen) return;
        function close() {
        setDropdownOpen(false);
        }
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
        window.removeEventListener('scroll', close, true);
        window.removeEventListener('resize', close);
        };
    }, [dropdownOpen]);

    function toggleDropdown() {
        if (!dropdownOpen && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setDropdownPos({ top: rect.bottom + 8, left: rect.left, width: rect.width });
        }
        setDropdownOpen((o) => !o);
    }

  if (!filtermodal) return null;

  return (
    <div
      className="h-screen w-screen bg-black/30 z-50 inset-0 fixed backdrop-blur-sm flex justify-center items-center p-4"
      onClick={resetAndClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`w-full max-w-2xl max-h-[85vh] bg-white border border-gray-300 rounded-3xl flex flex-col overflow-hidden ${inter.className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h2 className={`text-lg font-semibold ${jakarta.className}`}>Sort & Filter Stock</h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>
      </motion.div>
    </div>
  );
}