'use client';
import { useState } from "react";
import DashTile from "../ui/DashTitle";
import Template from "../ui/Template";
import { jakarta, inter } from "../ui/fonts";
import SearchBar from "../ui/nav_comps/searchBar";
import { IoFilterSharp } from "react-icons/io5";
import { HiOutlinePlus, HiOutlineArchiveBox, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineClock } from "react-icons/hi2";
import List_Product_Modal from "./components/List_Product"

const LOW_STOCK_THRESHOLD = 10;

interface ListedProduct {
    id: string;
    name: string;
    form: string;
    category: string;
    quantity: number;
    price: number;
    verified: boolean;
}

const initialProducts: ListedProduct[] = [
    { id: 'p1', name: 'Ibuprofen 400mg', form: 'Tablets', category: 'Pain Relief', quantity: 0, price: 12.50, verified: true },
    { id: 'p2', name: 'Lisinopril 10mg', form: 'Tablets', category: 'Cardio', quantity: 12, price: 24.00, verified: false },
    { id: 'p3', name: 'Omeprazole 20mg', form: 'Capsules', category: 'Gastro', quantity: 89, price: 18.75, verified: true },
    { id: 'p4', name: 'Omeprazole 20mg', form: 'Capsules', category: 'Gastro', quantity: 2, price: 18.75, verified: true },
];

function getStatus(quantity: number) {
    if (quantity === 0) return { label: 'Out of Stock', dot: 'bg-tertiary', color: 'text-tertiary' };
    if (quantity <= LOW_STOCK_THRESHOLD) return { label: 'Low Stock', dot: 'bg-yellow-600', color: 'text-yellow-600' };
    return { label: 'In Stock', dot: 'bg-primary', color: "text-primary" };
}

export default function Listing_products() {
    const [products, setProducts] = useState<ListedProduct[]>(initialProducts);
    const [search, setSearch] = useState('');
    const [apmodal, setApmodal] = useState(false);

    const updateQuantity = (id: string, value: number) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, quantity: Math.max(0, value) } : p));
    };

    const removeProduct = (id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const visibleProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex-1 min-h-screen bg-[#F8F9FA]">
            <Template>
                <List_Product_Modal  apmodal={apmodal} setApmodal={setApmodal}/>
                <DashTile title="Manage Products" desc="Add, edit, or track the status of your current listings." />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 2xl:px-16 min-[3840px]:px-32 mb-6">
                    <div className="flex items-center gap-4 w-full md:w-auto flex-1">
                        <SearchBar value={search} onChange={(e: any) => setSearch(e.target.value)} placeholder="Search medications..." />
                        <button className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-primary hover:border-primary transition-colors cursor-pointer">
                            <IoFilterSharp size={20} />
                        </button>
                    </div>
                    <button
                        onClick={() => { setApmodal(true) }}
                        className="flex items-center gap-2 bg-primary text-white h-12 px-6 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                        <HiOutlinePlus size={18} />
                        Add Product
                    </button>
                </div>

                <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 p-6 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className={`${jakarta.className} border-b border-gray-200`}>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider pl-2 min-w-21">Product Name</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider min-w-21">Category</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider min-w-21">Status</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right pr-4 min-w-21">Quantity</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right min-w-21">Price</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-center min-w-21">Verified</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right pr-2 min-w-21">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {visibleProducts.map(p => {
                                    const status = getStatus(p.quantity);
                                    return (
                                        <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="py-5 pl-2">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-primary border border-gray-200">
                                                        <HiOutlineArchiveBox size={20} />
                                                    </div>
                                                    <div>
                                                        <p className={`${jakarta.className} text-sm font-medium`}>{p.name}</p>
                                                        <p className={`${inter.className} text-xs text-gray-500`}>{p.form}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5">
                                                <span className={`${inter.className} text-sm text-gray-500`}>{p.category}</span>
                                            </td>
                                            <td className="py-5">
                                                <span className={`${jakarta.className} inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="py-5 text-right pr-4">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={p.quantity}
                                                    onChange={(e) => updateQuantity(p.id, parseInt(e.target.value) || 0)}
                                                    className="w-20 text-right text-sm bg-transparent border border-gray-300 rounded-md py-1 px-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                                />
                                            </td>
                                            <td className={`${inter.className} py-5 text-right text-sm`}>
                                                {p.price.toFixed(2)} DH
                                            </td>
                                            <td className="py-5 text-center">
                                                {p.verified
                                                    ? <HiOutlineCheckCircle className="inline text-primary" size={20} title="Verified by our team" />
                                                    : <HiOutlineClock className="inline text-orange-600" size={20} title="Unverified — pending review by our team" />
                                                }
                                            </td>
                                            <td className="py-5 text-right pr-2">
                                                <button
                                                    onClick={() => removeProduct(p.id)}
                                                    className="text-gray-400 hover:text-red-600 transition-colors opacity-100 p-2 rounded-full hover:bg-red-50 cursor-pointer"
                                                >
                                                    <HiOutlineTrash size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {visibleProducts.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className={`${inter.className} py-10 text-center text-sm text-gray-500`}>
                                            No products match your search.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200 flex items-center justify-between">
                        <p className={`${inter.className} text-xs text-gray-500`}>Showing {visibleProducts.length} of {products.length} products</p>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 border border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 transition-colors text-xs disabled:opacity-50 cursor-pointer" disabled>Prev</button>
                            <button className="px-3 py-1 border border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 transition-colors text-xs cursor-pointer">Next</button>
                        </div>
                    </div>
                </div>
            </Template>
        </div>
    );
}