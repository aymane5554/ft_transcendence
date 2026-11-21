'use client';
import { set_toast } from '@/utils/toast';
import { useState, useRef, useEffect } from 'react';
import { poppins, inter } from '@/app/fonts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineCloudArrowUp,
  HiOutlineDocumentText,
  HiChevronDown,
  HiCheck,
} from 'react-icons/hi2';
import { PiWarningCircleBold } from "react-icons/pi";
import ImportExample from './ImportExample';
import { filters } from '../page';

const fileTypeOptions = [
  { value: 'xlsx', label: 'Excel (.xlsx)' },
  { value: 'csv', label: 'CSV (.csv)' },
];

export default function Exportimportstock({
  iemodal,
  setIemodal,
  filters,
  search
}: {
  iemodal: boolean;
  setIemodal: (v: boolean) => void;
  filters: filters
  search: string
}) {
  const [mode, setMode] = useState<string>('export');
  const [fileType, setFileType] = useState<string>('xlsx');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [downloadurl, setDownloadurl] = useState<string>('')

  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function resetAndClose() {
    setIemodal(false);
    setMode('export');
    setFileType('xlsx');
    setFile(null);
    setDropdownOpen(false);
    if (downloadurl)
      URL.revokeObjectURL(downloadurl);
    setDownloadurl('');
    setReady(false);
  }

  function handleFileSelect(selected: File | null) {
    if (!selected) return;
    const ext = selected.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'csv') {
      set_toast('Please upload a .csv or .xlsx file', 0);
      return;
    }
    setFile(selected);
    setFileType(ext === 'csv' ? 'csv' : 'xlsx');
  }

  async function handleSubmit() {
    if (mode === 'import' && !file) {
      set_toast('Please select a file to import', 0);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'export') {
        set_toast(`Exporting stock as .${fileType}`, 1);
        
        const params = new URLSearchParams();
        const q = search.trim();

        if (q.length > 1) params.set('q', q);
        if (filters.sortby) params.set('sortby', filters.sortby === 'Price' ? 'ppm_price' : (filters.sortby === 'Update Time' ? 'updated_at' : filters.sortby.toLowerCase()));
        if (filters.sortorder) params.set('sortorder', (filters.sortorder == 'Ascending') ? 'asc' : 'desc');
        if (!filters.unverfied) params.set('unverfied', 'false');
        if (filters.instock !== undefined) params.set('instock', filters.instock ? 'true' : 'false');

        const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/export/${fileType}?${params.toString()}`, { credentials: 'include' });

        if (!res.ok)
        {
          set_toast('export failed', 0);
          setSubmitting(false);
          return ;
        }

        const blob = await res.blob();

        setDownloadurl(URL.createObjectURL(blob));
        setReady(true);
        
      } else {
        const formData = new FormData();
        formData.append('file', file as File);

        const upload = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/upload-pharmacy-document`,
          {
            credentials: 'include',
            body: formData,
            method: 'POST'
          }
        );

        const json = await upload.json();
        if (!upload.ok)
        {
          set_toast(json.message || 'Couldn\'t Your files Import The File', 0);
          return;
        }


        const importreq = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/import/${json.file_id}`, { credentials: 'include' })

        const res = await importreq.json();
        if (!importreq.ok)
        {
          set_toast(res.message || res.error?.message || 'Couldn\'t Import Your File', 0);
          return;
        }

        set_toast(`${res.imported} imported, ${res.skipped} not found`, 1);
        resetAndClose();
      }
    } catch (err) {
      set_toast('Something went wrong, please try again', 0);
    } finally {
      setSubmitting(false);
    }
  }

  function handleDownload(url: string)
  {
    const a = document.createElement('a');
    a.href = url;
    a.download = `products.${fileType}`;
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
    setReady(false);
    resetAndClose();
  }

  if (!iemodal) return null;

  const selectedOption = fileTypeOptions.find((o) => o.value === fileType);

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
          <h2 className={`text-lg font-semibold ${poppins.className}`}>Export / Import Stock</h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        <div className={`flex flex-col gap-6 px-6 2xl:px-8 py-6 ${mode == 'import' ? "overflow-auto" : "overflow-visible"}`}>
          {mode === 'import' && 
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex gap-2 items-center">
                <PiWarningCircleBold />
                Products that are not available in our database will not be imported.
              </p>
          }
          <div className="flex bg-gray-100 rounded-xl p-1 w-fit" >
            <button
              onClick={() => setMode('export')}
              disabled={(mode === 'import' && !!file) || downloadurl !== ''}
              className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
                mode === 'export' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
              }`}
            >
              Export
            </button>
            <button
              onClick={() => setMode('import')}
              disabled={(mode === 'import' && !!file) || downloadurl !== ''}
              className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
                mode === 'import' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
              }`}
            >
              Import
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label className={`${inter.className} text-sm font-medium text-gray-600`}>
              File format
            </label>
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                disabled={(mode === 'import' && !!file) || downloadurl !== ''}
                className={`${inter.className} w-full flex items-center justify-between border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:bg-gray-50 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors ${
                  dropdownOpen ? 'ring-2 ring-primary/30 border-primary' : ''
                }`}
              >
                <span>{selectedOption?.label}</span>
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
                    className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden py-1"
                  >
                    {fileTypeOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setFileType(opt.value);
                          setDropdownOpen(false);
                        }}
                        className={`${inter.className} w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors cursor-pointer ${
                          opt.value === fileType ? 'text-(--tertiary) font-semibold' : 'text-gray-700'
                        }`}
                      >
                        {opt.label}
                        {opt.value === fileType && <HiCheck size={16} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {mode === 'import' && file && (
              <p className={`${inter.className} text-xs text-gray-400`}>
                Format is auto-detected from the uploaded file.
              </p>
            )}
            {mode === 'import' && !file && <ImportExample fileType={fileType} />}
          </div>

          {mode === 'import' && (
            <div className="flex flex-col gap-2">
              <label className={`${inter.className} text-sm font-medium text-gray-600`}>
                Upload file
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer
                  transition-colors border-gray-300 hover:border-gray-400 bg-gray-50`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <>
                    <HiOutlineDocumentText className="text-(--tertiary)" size={28} />
                    <p className={`${poppins.className} text-sm font-semibold`}>{file.name}</p>
                    <p className={`${inter.className} text-xs text-gray-500`}>
                      {(file.size / 1024).toFixed(1)} KB — click or drop to replace
                    </p>
                  </>
                ) : (
                  <>
                    <HiOutlineCloudArrowUp className="text-gray-400" size={28} />
                    <p className={`${poppins.className} text-sm font-semibold text-gray-600`}>
                      Click to upload
                    </p>
                    <p className={`${inter.className} text-xs text-gray-400`}>.csv or .xlsx files</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 2xl:px-8 py-4 border-t border-gray-200 bg-gray-50/50">
          <button
            onClick={resetAndClose}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer`}
          >
            Cancel
          </button>
          <button
            onClick={() => {ready ? handleDownload(downloadurl) : handleSubmit()}}
            disabled={submitting || (mode === 'import' && !file)}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold bg-(--tertiary) text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {submitting ? 'Please wait…' : mode === 'export' ? ready ? 'Download' : 'Export' : 'Import'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}