'use client';
import { set_toast } from '@/lib/toast';
import { useState, useRef } from 'react';
import { jakarta, inter } from '@/app/fonts';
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

    const [submitting, setSubmitting] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [opt, setOpt] = useState<string>('Name');
    const [stock_status, setStock_status] = useState<string>('All');
    const [sortorder, setSortoder] = useState<string>('ascending');
    const [unverified , setUnverified ] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    

    function resetAndClose() {
        setFiltermodal(false);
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
        className={`w-full max-w-2xl max-h-[85vh] bg-white border border-gray-300 rounded-3xl flex flex-col ${inter.className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className={`text-lg font-semibold ${jakarta.className}`}>Sort & Filter Stock</h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        <div className='flex flex-col py-8 gap-3 lg:flex-row'>
          <div className='flex-1 px-6 flex flex-col gap-4'>
                <h3 className={`text-lg font-semibold ${jakarta.className} `}>Sort By</h3>
                <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                  <button
                    onClick={() => setSortoder('ascending')}
                    className={`${jakarta.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      sortorder === 'ascending' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                    }`}
                  >
                    Ascending
                  </button>
                  <button
                    onClick={() => setSortoder('descending')}
                    className={`${jakarta.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      sortorder === 'descending' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                    }`}
                  >
                    Descending
                  </button>
                </div>
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    className={`${inter.className} w-full flex items-center justify-between border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors ${
                      dropdownOpen ? 'ring-2 ring-primary/30 border-primary' : ''
                    }`}
                  >
                    <span>{opt}</span>
                    <HiChevronDown
                      size={18}
                      className={`text-gray-400 transition-transform duration-200 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                <AnimatePresence> {/*handles exit animations (react removing component problem)*/}
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                    >
                      {sortOpt.map((sopt) => (
                        <button
                          key={sopt}
                          type="button"
                          onClick={() => {
                            setOpt(sopt);
                            setDropdownOpen(false);
                          }}
                          className={`${inter.className} w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors cursor-pointer ${
                            sopt === opt ? 'text-primary font-semibold' : 'text-gray-700'
                          }`}
                        >
                          {sopt}
                          {sopt === opt && <HiCheck size={16} />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
          </div>

          <div className='flex-1 px-6 flex flex-col gap-4'>
            <h3 className={`text-lg font-semibold ${jakarta.className}`}>Filters</h3>
             <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                <button
                  onClick={() => setStock_status('All')}
                  className={`${jakarta.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    stock_status === 'All' ? 'bg-white shadow-sm text-gray-700' : 'text-gray-500'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStock_status('in Stock')}
                  className={`${jakarta.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    stock_status === 'in Stock' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                  }`}
                >
                  In Stock
                </button>
                <button
                  onClick={() => setStock_status('out of Stock')}
                  className={`${jakarta.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    stock_status === 'out of Stock' ? 'bg-white shadow-sm text-tertiary' : 'text-gray-500'
                  }`}
                >
                  Out of Stock
                </button>
              </div>
              <div className='flex justify-between px-1'>
                <label className={`text-sm ${jakarta.className} font-semibold`}>Show Unverified Products</label>
                <button onClick={() => setUnverified(prev => !prev)} className={`${!unverified ? 'bg-primary' : 'bg-gray-200'} h-7 w-12 shrink-0 relative rounded-full transition-colors duration-150`}>
                  <span className={`absolute rounded-full bg-white w-5 h-5 top-1 transition duration-150 ease-linear left-1 ${!unverified ? 'translate-x-5' : 'translate-x-0'}`}></span>{/*how much transition = width − span width − (2 × left-1) */}
                </button>
              </div>
            </div>
          </div>
        <div className="flex justify-end gap-3 px-6 2xl:px-8 py-4 border-t border-gray-200 bg-gray-50/50 rounded-b-3xl">
          <button
            onClick={resetAndClose}
            className={`${jakarta.className} px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer`}
          >
            Cancel
          </button>
          <button
            // onClick={handleSubmit}
            className={`${jakarta.className} px-5 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {submitting ? 'Please wait…' : "Apply"}
          </button>
      </div>
      </motion.div>
    </div>
  );
}