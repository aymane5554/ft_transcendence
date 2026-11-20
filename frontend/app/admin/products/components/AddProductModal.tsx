'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { MdOutlineAdd } from 'react-icons/md'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'

interface NewProductInterface {
    name: string,
    form: string,
    dosage?: string | null,
    category: string,
    manufacturer: string,
    amm_number?: string | null,
    tableau?: string | null,
    price: string,
    reimbursable: boolean,
    base_reimbursement?: string | null
}

interface AddProductModalProps {
    addProductOpen: boolean,
    setAddProductOpen: Dispatch<SetStateAction<boolean>>,
    fetchProducts: () => Promise<void>
}

export default function AddProductModal({
    addProductOpen,
    setAddProductOpen,
    fetchProducts
}: AddProductModalProps) {
    const [addProductLoading, setAddProductLoading] = useState<boolean>(false)
    const [name, setName] = useState<string>("")
    const [form, setForm] = useState<string>('')
    const [dosage, setDosage] = useState<string | null>(null)
    const [category, setCategory] = useState<string>('')
    const [baseReimbursement, setBaseReimbursement] = useState<string | null>(null)
    const [manufacturer, setManufacturer] = useState<string>('')
    const [ammNumber, setAmmNumber] = useState<string | null>(null)
    const [tableau, setTableau] = useState<string | null>(null)
    const [price, setPrice] = useState<string>("")
    const [reimbursable, setReimbursable] = useState<boolean>(false)

    function resetProductForm() {
        setName("")
        setForm("")
        setDosage("")
        setCategory("")
        setBaseReimbursement("")
        setManufacturer("")
        setAmmNumber("")
        setTableau("")
        setPrice("")
        setReimbursable(false)
    }

    function validate() {
        if (!name.trim()) {
            set_toast("Name is required", 0)
            return false
        }
        if (!form.trim()) {
            set_toast("Form is required", 0)
            return false
        }
        if (!category.trim()) {
            set_toast("Category is required", 0)
            return false
        }
        if (!manufacturer.trim()) {
            set_toast("Manufacturer is required", 0)
            return false
        }
        if (!price.trim()) {
            set_toast("Price is required", 0)
            return false
        } else {
            const number = Number(price.trim())
            if (Number.isNaN(number)) {
                set_toast("Price is invalid", 0)
                return false
            }
            if (number < 0) {
                set_toast("Price can't be negative", 0)
                return false
            }
        }
        if (dosage?.trim()) {
            const dosageRegex = /^[0-9]+ [a-zA-Z]+$/
            if (!dosageRegex.test(dosage.trim())) {
                set_toast("Dosage is invalid", 0)
                return false
            }
        }
        if (ammNumber?.trim()) {
            const number = Number(ammNumber.trim())
            if (Number.isNaN(number)) {
                set_toast("Amm number is invalid", 0)
                return false
            }
            if (number < 0) {
                set_toast("Amm number can't be negative", 0)
                return false
            }
        }
        if (tableau?.trim()) {
            if (tableau.trim() !== 'A' && tableau.trim() !== 'B' && tableau.trim() !== 'C') {
                set_toast("Tableau can only be A or B or C", 0)
                return false
            }
        }
        if (reimbursable) {
            if (!baseReimbursement?.trim()) {
                set_toast("Base reimbursment is empty", 0)
                return false
            }
            const number = Number(baseReimbursement.trim())
            if (Number.isNaN(number)) {
                set_toast("Base reimbursment is invalid", 0)
                return false
            }
            if (number < 0) {
                set_toast("Base reimbursment can't be negative", 0)
                return false
            }
        }
        return true
    }

    function getBody() {
        const body: NewProductInterface = {
            name: name.trim(),
            price: price.trim(),
            reimbursable,
            form: form.trim(),
            manufacturer: manufacturer.trim(),
            category: category.trim()
        }
        if (dosage?.trim())
            body.dosage = dosage.trim()
        if (ammNumber?.trim())
            body.amm_number = ammNumber.trim()
        if (tableau?.trim())
            body.tableau = tableau.trim()
        if (reimbursable)
            body.base_reimbursement = baseReimbursement?.trim()
        return body
    }

    async function addProduct() {
        try {
            setAddProductLoading(true)
            if (!validate())
                return
            const body: NewProductInterface = getBody()
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/add-product`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(body)
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            resetProductForm()
            setAddProductOpen(false)
            await fetchProducts()
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setAddProductLoading(false)
        }
    }

    if (!addProductOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => setAddProductOpen(false)}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                    <h2 className={`text-lg font-bold text-gray-800 truncate pr-4 ${poppins.className}`}>
                        Add product
                    </h2>
                    <button
                        onClick={() => setAddProductOpen(false)}
                        className="text-gray-400 text-2xl leading-none hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 overflow-y-auto">
                    <div className="sm:col-span-2">
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Name*</p>
                        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dolipran"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Form*</p>
                        <input value={form} onChange={(e) => setForm(e.target.value)} placeholder="POUDRE POUR SOLUTION BUVABLE"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Dosage</p>
                        <input value={dosage ?? ''} onChange={(e) => setDosage(e.target.value)} placeholder="300 MG"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Category*</p>
                        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="PARACETAMOL"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Base Reimbursement</p>
                        <input type="number" value={baseReimbursement ?? ''} onChange={(e) => setBaseReimbursement(e.target.value)}
                            disabled={!reimbursable} placeholder="12.85"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 disabled:bg-gray-50 disabled:text-gray-300" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Manufacturer*</p>
                        <input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} placeholder="Opella"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">AMM Number</p>
                        <input type="number" value={ammNumber ?? ''} onChange={(e) => setAmmNumber(e.target.value)} placeholder="6118000040279"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Tableau</p>
                        <input value={tableau ?? ''} onChange={(e) => setTableau(e.target.value)} placeholder="A"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Price (PPM)*</p>
                        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="12.85"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                    </div>

                    <p className="flex items-center gap-3 text-gray-900 cursor-pointer">
                        <input type="checkbox" checked={reimbursable} onChange={(e) => setReimbursable(e.target.checked)}
                            className="w-5 h-5 cursor-pointer" />
                        Reimbursable
                    </p>
                </div>

                <div className="px-8 py-4 border-t border-gray-200 bg-gray-50 flex justify-end items-center gap-6">
                    <button
                        onClick={() => setAddProductOpen(false)}
                        className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={addProduct}
                        disabled={addProductLoading}
                        className="flex items-center justify-center gap-1 px-6 py-3 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-xl transition-colors cursor-pointer">
                        Add Product
                        {
                            addProductLoading ?
                                <FaCircleNotch className="animate-spin text-white w-4 h-4" />
                            :
                                <MdOutlineAdd className="w-4 h-4" />
                        }
                    </button>
                </div>
            </div>
        </div>
    )
}
