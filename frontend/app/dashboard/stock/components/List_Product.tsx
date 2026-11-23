'use client';
import { set_toast } from '@/utils/toast';
import { useState, useEffect, useRef } from 'react';
import { poppins, inter } from '@/app/fonts';
import { motion } from 'framer-motion';

interface Product {
  pr_id: string;
  name: string;
  form?: string;
  dosage?: string;
  manufacturer?: string;
  ppm_price: number;
  is_reimbursable: boolean;
  category?: string;
  verified: boolean;
}

interface ListedProduct {
    id: string;
    name: string;
    form: string;
    category: string;
    quantity: number;
    ppm_price: number;
    verified: boolean;
}

type Step = 'search' | 'quantity' | 'add-new';

export default function AddStockModal({
  apmodal,
  setApmodal,
  list
}: {
  apmodal: boolean;
  setApmodal: (v: boolean) => void;
  list: ListedProduct[] | [];
}) {
  const [step, setStep] = useState<Step>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_DASHBOARD_API}/product/search?q=${encodeURIComponent(query)}`,
          { credentials: 'include' }
        );
        if (!res.ok) {
          setResults([]);
          return;
        }
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  function resetAndClose() {
    setStep('search');
    setQuery('');
    setResults([]);
    setSelected(null);
    setQuantity('1');
    setApmodal(false);
  }

  function pickProduct(p: Product) {
    setSelected(p);
    setStep('quantity');
  }

  async function confirmListing() {
    if (!selected) return;
    const qty = Number(quantity);
    if (isNaN(qty) || qty < 0) {
      set_toast('Enter a valid quantity.', 0);
      return;
    }

    setSubmitting(true);
    try {
      const isListed = list.find(e => e.name === selected.name);

      if (isListed)
      {
        set_toast("The Product is already listed", 0);
        resetAndClose()
        return;
      }
      const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          product_id: selected.pr_id,
          quantity: qty,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok)
      {
          const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
          const msg = Array.isArray(raw) ? raw[0] : raw;
          set_toast(msg ?? 'Failed to list product. Try again.', 0);
          return ;
      }
      resetAndClose();
    } catch {
      set_toast('Failed to list product. Try again.', 0);
    } finally {
      setSubmitting(false);
    }
  }

  if (!apmodal) return null;

  return (
    <div
      className="h-screen w-screen bg-black/30 z-50 inset-0 fixed backdrop-blur-sm flex justify-center items-center p-4"
      onClick={resetAndClose}
    >
      <div
        className={`w-full max-w-2xl max-h-[85vh] bg-white border border-gray-300 rounded-3xl flex flex-col overflow-hidden ${inter.className}`}
        onClick={(e) => e.stopPropagation()}
      >

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h2 className={`text-lg font-semibold ${poppins.className}`}>
            {step === 'search' && 'Add Product to Stock'}
            {step === 'quantity' && 'Set Quantity'}
            {step === 'add-new' && 'Add New Product'}
          </h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>


        {step === 'search' && (
          <div className="flex-1 min-h-0 flex flex-col px-6 py-4">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product name..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            <div className="flex-1 min-h-0 overflow-y-auto mt-3 space-y-2">
              {searching && <p className="text-sm text-gray-400">Searching...</p>}

              {!searching && query.trim().length >= 2 && results?.length === 0 && (
                <p className="text-sm text-gray-500">No products found for "{query}".</p>
              )}

              {results?.map((p) => (
                <motion.button
                   initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ease: 'easeInOut', duration: 0.4 }}
                  key={p.pr_id}
                  onClick={() => pickProduct(p)}
                  className="w-full text-left border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-50 flex justify-between items-center cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-gray-500">
                      {[p.form, p.dosage, p.manufacturer].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{p.ppm_price} DH</span>
                </motion.button>
              ))}
            </div>

            <button
              onClick={() => setStep('add-new')}
              className="mt-3 text-sm text-emerald-700 hover:underline self-start shrink-0 cursor-pointer"
            >
              Can't find it? Add a new product to the database
            </button>
          </div>
        )}

        {step === 'quantity' && selected && (
          <div className="flex-1 min-h-0 flex flex-col px-6 py-4">
            <div className="border border-gray-200 rounded-xl px-4 py-3 mb-4">
              <p className="text-sm font-medium">{selected.name}</p>
              <p className="text-xs text-gray-500">
                {[selected.form, selected.dosage, selected.manufacturer].filter(Boolean).join(' · ')}
              </p>
            </div>

            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Quantity</label>
            <input
              type="number"
              min={0}
              autoFocus
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep('search')} className="px-4 py-2 text-sm rounded-lg border border-gray-300 cursor-pointer">
                Back
              </button>
              <button
                onClick={confirmListing}
                disabled={submitting}
                className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold bg-(--tertiary) text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {submitting ? 'Adding...' : 'Add to Stock'}
              </button>
            </div>
          </div>
        )}

        {step === 'add-new' && (
          <NewProductForm
            initialName={query}
            onCreated={(created) => {
              setSelected(created);
              setStep('quantity');
            }}
            onBack={() => setStep('search')}
          />
        )}
      </div>
    </div>
  );
}

interface form
{
    name: string;
    form: string;
    dosage?: string;
    manufacturer: string;
    amm_number?: string;
    ppm_price: string;
    tableau?: string;
    is_reimbursable: boolean;
    base_remboursement?: string;
    category: string;
}

function NewProductForm({initialName, onCreated, onBack, }: { initialName: string; onCreated: (p: Product) => void; onBack: () => void; })
{
    const [form, setForm] = useState<form>({
        name: initialName,
        form: '',
        manufacturer: '',
        ppm_price: '',
        is_reimbursable: false,
        base_remboursement: '',
        tableau: '',
        amm_number: '',
        category: '',
        dosage: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<boolean>(false);

    function update<K extends keyof typeof form>(field: K, value: (typeof form)[K])
    {
      setForm((prev) => ({ ...prev, [field]: value }));
    }

    async function handleSubmit(e: React.FormEvent)
    {
      e.preventDefault();
      setError(false);

      if (!form.name.trim() || !form.ppm_price || !form.form.trim() || !form.category.trim() || !form.manufacturer.trim()) {
        setError(true);
        set_toast("please fill the required Fields", 0);
        return;
    }
    if ((form.is_reimbursable && !form.base_remboursement))
    {
        setError(true);
        set_toast("please fill the required Fields", 0);
        return;
    }


    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...form,
          amm_number: form.amm_number ? Number(form.amm_number) : null,
          ppm_price: Number(form.ppm_price),
          base_remboursement: form.base_remboursement ? Number(form.base_remboursement) : null,
          tableau: form.tableau || null,
          dosage: form.dosage || null
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok)
      {
        const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
        const msg = Array.isArray(raw) ? raw[0] : raw;
        set_toast(msg ?? 'Failed to add product. Please try again.', 0);
        return ;
      } 

      const created: Product = json;
      
      onCreated(created);
    } catch {
      set_toast('Failed to add product. Please try again.', 0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4">
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          This product will be added as unverified and won't appear as trusted until an admin reviews it.
        </p>

        <div>
          <label className={`text-xs font-medium uppercase tracking-wide ${(error && !form.name) ? 'text-red-500' : 'text-gray-600'}`} title='Medicament name'>Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm ${(error && !form.name) ? 'border-red-500' : 'border-gray-300'}`}
            placeholder='Dolipran'
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={`text-xs font-medium uppercase tracking-wide ${(error && !form.form) ? 'text-red-500' : 'text-gray-600'}`} title='Medicament Form'>Form *</label>
            <input
              type="text"
              value={form.form}
              onChange={(e) => update('form', e.target.value)}
              className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm ${(error && !form.form) ? 'border-red-500' : 'border-gray-300'}`}
              placeholder='POUDRE POUR SOLUTION BUVABLE'
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide" title='Medicament dosage in mg'>Dosage</label>
            <input
              type="text"
              value={form.dosage}
              onChange={(e) =>  update('dosage', e.target.value)}
              onBlur={(e) => {
                  const value = e.target.value.trim();
                  if (!value) return;
                  if (!value.match(/^[0-9]+ [a-zA-Z]+$/))
                  {
                    update('dosage', '')
                    set_toast('Invalid dosage format', 0);
                  }
              }}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder='300 MG'
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div title='Medicament Category'>
            <label className={`text-xs font-medium  uppercase tracking-wide ${(error && !form.category) ? 'text-red-500' : 'text-gray-600'}`} >Category *</label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm ${(error && !form.category) ? 'border-red-500' : 'border-gray-300'}`}
              placeholder='PARACETAMOL'
            />
          </div>
          <div title='base remboursement percentage'>
            <label className={`text-xs font-medium text-gray-600 uppercase tracking-wide ${(error && form.is_reimbursable && !form.base_remboursement) ? 'text-red-500' : 'text-gray-600'}`} >base remboursement</label>
            <input
              type="text" 
              inputMode="numeric"  
              onChange={(e) => {update('base_remboursement', e.target.value)}}
              onBlur={(e) => {
                  const value =  e.target.value;

                  if (!value) return ;

                  if (!value.match(/^[0-9]+(?:\.[0-9]+)?$/))
                  {
                    update('base_remboursement', '');
                    set_toast('Please provide a valid base remboursement', 0);
                  }
              }}
              disabled={!form.is_reimbursable}
              value={form.base_remboursement}
              className={`mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm disabled:opacity-50 ${(error && form.is_reimbursable && !form.base_remboursement)? 'border-red-500' : 'border-gray-300'}`}
              placeholder='12.85'
            />
          </div>
          <div title='The manufactrurer of the Medicament'>
            <label className={`text-xs font-medium uppercase tracking-wide ${(error && !form.manufacturer) ? 'text-red-500' : 'text-gray-600'}`} >Manufacturer *</label>
            <input
              type="text"
              value={form.manufacturer}
              onChange={(e) => update('manufacturer', e.target.value)}
              className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm ${(error && !form.manufacturer) ? 'border-red-500' : 'border-gray-300'}`}
              placeholder='Opella'
            />
          </div>
          <div title='Marketing Authorization (Autorisation de Mise sur le Marché)'>
            <label className="text-xs font-medium uppercase tracking-wide text-gray-600" >Amm Number</label>
            <input
              type="text" 
              maxLength={13} 
              onChange={(e) => {e.target.value = e.target.value.replace(/[^0-9]/g, ''); update('amm_number', e.target.value)}}
              value={form.amm_number}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder='6118000040279'
            />
          </div>
          <div title='Legal classification (Classification réglementaire)'>
            <label className="text-xs font-medium uppercase tracking-wide text-gray-600" >Tableau</label>
            <input
              type="text"
              value={form.tableau}
              onChange={(e) => update('tableau', e.target.value)}
              onBlur={(e) => {
                const value = e.target.value.trim();

                if (!value) return;

                if (!value.match(/^[ABC]$/))
                {
                  update('tableau', '');
                  set_toast('Invalid Tableau value (A, B, C)', 0);
                }
              }}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder='A'
            />
          </div>
          <div title='Medicament price'>
            <label className={`text-xs font-medium uppercase tracking-wide ${(error && !form.ppm_price) ? 'text-red-500' : 'text-gray-600'}`} >Price (PPM) *</label>
            <input
              type="text" 
              inputMode="numeric"  
              onChange={(e) => {update('ppm_price', e.target.value)}}
              onBlur={(e) => {
                  const value =  e.target.value;

                  if (!value) return ;

                  if (!value.match(/^[0-9]+(?:\.[0-9]+)?$/))
                  {
                    update('ppm_price', '');
                    set_toast('Please provide a valid price', 0);
                  }
              }}
              value={form.ppm_price}
              className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm ${(error && !form.ppm_price) ? 'border-red-500' : 'border-gray-300'}`}
              placeholder='12.85'
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm" title='this is the Medicament reimursable (if you checked it you have to enter base remboursement perentage)'>
          <input
            type="checkbox"
            checked={form.is_reimbursable}
            onChange={(e) => update('is_reimbursable', e.target.checked)}
          />
          Reimbursable
        </label>
      </div>

        <div className="flex justify-end gap-3 px-6 2xl:px-8 py-4 border-t border-gray-200 bg-gray-50/50">
          <button
            type="button"
            onClick={onBack}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold bg-(--tertiary) text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {submitting ? 'Please wait…' : "Add Product"}
          </button>
        </div>
    </form>
  );
}