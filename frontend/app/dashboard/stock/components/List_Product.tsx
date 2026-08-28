'use client';
import { useState, useEffect, useRef } from 'react';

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

type Step = 'search' | 'quantity' | 'add-new';

export default function AddStockModal({
  apmodal,
  setApmodal,
}: {
  apmodal: boolean;
  setApmodal: (v: boolean) => void;
}) {
  const [step, setStep] = useState<Step>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // debounced search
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
          `${process.env.NEXT_PUBLIC_API_URL}/products/search?q=${encodeURIComponent(query)}`,
          { credentials: 'include' }
        );
        const data = await res.json();
        setResults(data);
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
    setError(null);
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
      setError('Enter a valid quantity.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/listed-products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          pr_id: selected.pr_id,
          quantity: qty,
          in_stock: qty > 0,
        }),
      });
      if (!res.ok) throw new Error();
      resetAndClose();
    } catch {
      setError('Failed to list product. Try again.');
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
        className="w-full max-w-2xl max-h-[85vh] bg-white border border-gray-300 rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h2 className="text-lg font-semibold">
            {step === 'search' && 'Add Product to Stock'}
            {step === 'quantity' && 'Set Quantity'}
            {step === 'add-new' && 'Add New Product'}
          </h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        {/* STEP 1: search */}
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

              {!searching && query.trim().length >= 2 && results.length === 0 && (
                <p className="text-sm text-gray-500">No products found for "{query}".</p>
              )}

              {results.map((p) => (
                <button
                  key={p.pr_id}
                  onClick={() => pickProduct(p)}
                  className="w-full text-left border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-50 flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-gray-500">
                      {[p.form, p.dosage, p.manufacturer].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{p.ppm_price} DH</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep('add-new')}
              className="mt-3 text-sm text-emerald-700 hover:underline self-start shrink-0"
            >
              Can't find it? Add a new product to the database
            </button>
          </div>
        )}

        {/* STEP 2: quantity */}
        {step === 'quantity' && selected && (
          <div className="flex-1 min-h-0 flex flex-col px-6 py-4">
            <div className="border border-gray-200 rounded-xl px-4 py-3 mb-4">
              <p className="text-sm font-medium">{selected.name}</p>
              <p className="text-xs text-gray-500">
                {[selected.form, selected.dosage, selected.manufacturer].filter(Boolean).join(' · ')}
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
                {error}
              </p>
            )}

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
              <button onClick={() => setStep('search')} className="px-4 py-2 text-sm rounded-lg border border-gray-300">
                Back
              </button>
              <button
                onClick={confirmListing}
                disabled={submitting}
                className="px-4 py-2 text-sm rounded-lg bg-emerald-700 text-white disabled:opacity-50"
              >
                {submitting ? 'Adding...' : 'Add to Stock'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: add new product */}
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

function NewProductForm({
  initialName,
  onCreated,
  onBack,
}: {
  initialName: string;
  onCreated: (p: Product) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState({
    name: initialName,
    form: '',
    dosage: '',
    manufacturer: '',
    amm_number: '',
    ppm_price: '',
    tableau: '',
    is_reimbursable: false,
    code_tarif_reference: '',
    base_remboursement: '',
    category: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.ppm_price) {
      setError('Name and price are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...form,
          amm_number: form.amm_number ? Number(form.amm_number) : null,
          ppm_price: Number(form.ppm_price),
          base_remboursement: form.base_remboursement ? Number(form.base_remboursement) : null,
          tableau: form.tableau || null,
        }),
      });
      if (!res.ok) throw new Error();
      const created: Product = await res.json();
      onCreated(created);
    } catch {
      setError('Failed to add product. Try again.');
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

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
        )}

        <div>
          <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Form</label>
            <input
              type="text"
              value={form.form}
              onChange={(e) => update('form', e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Dosage</label>
            <input
              type="text"
              value={form.dosage}
              onChange={(e) => update('dosage', e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Manufacturer</label>
            <input
              type="text"
              value={form.manufacturer}
              onChange={(e) => update('manufacturer', e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Price (PPM) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.ppm_price}
              onChange={(e) => update('ppm_price', e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_reimbursable}
            onChange={(e) => update('is_reimbursable', e.target.checked)}
          />
          Reimbursable
        </label>
      </div>

      <div className="flex justify-between px-6 py-4 border-t border-gray-200 shrink-0">
        <button type="button" onClick={onBack} className="px-4 py-2 text-sm rounded-lg border border-gray-300">
          Back to Search
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 text-sm rounded-lg bg-emerald-700 text-white disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}