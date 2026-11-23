'use client';
import { useEffect, useRef, useState } from "react";
import DashTile from "../../../components/DashTitle";
import Template from "../../../components/Template";
import { poppins, inter } from "../../fonts";
import { IoFilterSharp } from "react-icons/io5";
import { HiOutlinePlus, HiOutlineArchiveBox, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineClock } from "react-icons/hi2";
import List_Product_Modal from "./components/List_Product"
import { set_toast } from "@/utils/toast";
import { motion } from 'framer-motion';
import { MdOutlineImportExport } from "react-icons/md";
import  Exportimportstock from "./components/import_export"
import Filtermodal from "./components/Filter_modal";
import ConfirmationModal from "../../../components/Deleteconfirmemodal";


const LOW_STOCK_THRESHOLD = 10;

interface ListedProduct {
    id: string;
    name: string;
    form: string;
    category: string;
    quantity: number;
    ppm_price: number;
    verified: boolean;
}

interface timer_track
{
    id: string;
    timer: NodeJS.Timeout;
}

export interface filters{
    sortby: string;
    sortorder: string;
    unverfied: boolean;
    instock?: boolean;
}

function getStatus(quantity: number) {
    if (quantity === 0) return { label: 'Out of Stock', dot: 'bg-red-800', color: 'text-red-800' };
    if (quantity <= LOW_STOCK_THRESHOLD) return { label: 'Low Stock', dot: 'bg-yellow-600', color: 'text-yellow-600' };
    return { label: 'In Stock', dot: 'bg-(--tertiary)', color: "text-(--tertiary)" };
}


export default function Listing_products() {
    const [products, setProducts] = useState<ListedProduct[]>([]);
    const [search, setSearch] = useState<string>('');
    const [apmodal, setApmodal] = useState(false);
    const [iemodal, setIemodal] = useState(false);
    const [filtermodal, setFiltermodal] = useState(false);
    const [page, setPage] = useState(1);
    const [totalpages, setTotalpages] = useState(1);
    const [update, setUpdate] = useState(false);
    const [filterparam, setFilterparam] = useState<filters>({ sortby: "Name", sortorder: "Ascending", unverfied: true})
    const [confirmmodal, setConfirmmodal] = useState<boolean>(false);
    const [deleteid, setDeleteid] = useState<string>('');
    const [confirmclear, setConfirmclear] = useState<boolean>(false);
    const timer = useRef<timer_track[]>([]);

    const fetchTbale = async () => {
        try{
            const params = new URLSearchParams();
            const limit = 10;

            params.set('limit', limit.toString());
            params.set('page', page.toString());
            if (search) params.set('q', search);
            if (filterparam.sortby) params.set('sortby', filterparam.sortby === 'Price' ? 'ppm_price' : (filterparam.sortby === 'Update Time' ? 'updated_at' : filterparam.sortby.toLowerCase()));
            if (filterparam.sortorder) params.set('sortorder', (filterparam.sortorder == 'Ascending') ? 'asc' : 'desc');
            if (!filterparam.unverfied) params.set('unverfied', 'false');
            if (filterparam.instock !== undefined) params.set('instock', filterparam.instock ? 'true' : 'false');

            const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/Table_Product?${params.toString()}`, { credentials: 'include'});
            const data = await response.json();
            
            if (!response.ok)
            {
                const err_message = data.error.message || "Somthing Went Wrong"
                set_toast(err_message, 0);
                return ;
            }

            setProducts(data.data);
            setTotalpages(data.totalpages ? data.totalpages : 1);
            setPage(prev => prev > data.totalpages ? (data.totalpages ? data.totalpages : 1) : prev); //page become 0 when search doesn't return a product
        }catch(err: any)
        {
            set_toast("Somthing Went Wrong", 0);
        }
    }

    useEffect(() => {
        fetchTbale()
    }, [page, update, apmodal, filterparam, iemodal]);

    useEffect(() => {
        const trimed = search.trim();

        if (trimed.length === 1)
            return;

        const time = setTimeout(() => fetchTbale(), 500);

        return () => { clearTimeout(time) };
    }, [search]);

    const updateQuantity = async (id: string, value: number) => {
        try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/${id}`,{
                method: "PATCH",
                headers: {
                "Content-Type": "application/json", 
                },
                body: JSON.stringify({"quantity": value}),
                credentials: "include"
            })

                if (!response.ok)
            {
                const json = await response.json().catch(() => null);
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                fetchTbale();
                return ;
            }

            // set_toast("Updated Succesfully", 1);
            setProducts(prev => prev.map(p => (p.id === id) ? {...p, quantity: value} : p));
            setUpdate(prev => !prev);
        }catch(err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    };

    const clearListedProducts = async (id: string) => {
        try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products`, {method: 'DELETE', credentials: 'include'});
            if (!response.ok)
            {
                const json = await response.json().catch(() => null);
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                return ;
            }
            setUpdate(prev => !prev);
        }catch (err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    }

    const removeProduct = async (id: string) => {
        try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/${id}`, {method: 'DELETE', credentials: 'include'});
            if (!response.ok)
            {
                const json = await response.json().catch(() => null);
                const raw = json?.error?.message ?? json?.message ?? (typeof json?.error === 'string' ? json.error : null);
                set_toast((Array.isArray(raw) ? raw[0] : raw) ?? 'Something Went Wrong', 0);
                return ;
            }
            setUpdate(prev => !prev);
            if (page >= totalpages)
                setPage(prev => prev - 1 ? prev - 1: prev);
        }catch (err: any)
        {
            set_toast("Something Went Wrong", 0);
        }
    };

    return (
        <div className="flex-1 min-h-screen min-w-0">
            <Template>
                <Filtermodal filtermodal={filtermodal} setFiltermodal={setFiltermodal} filterparam={filterparam} setFilterparam={setFilterparam}/>
                <List_Product_Modal  apmodal={apmodal} setApmodal={setApmodal} list={products}/>
                <Exportimportstock iemodal={iemodal} setIemodal={setIemodal} filters={filterparam} search={search}/>
                <DashTile title="Manage Products" desc="Add, edit, or track the status of your current listings." />
                <ConfirmationModal confirmmodal={confirmmodal} setConfirmmodal={setConfirmmodal} func={removeProduct} id={deleteid} setId={setDeleteid} message="Please confirm the deletion of the selected product"/>
                <ConfirmationModal confirmmodal={confirmclear} setConfirmmodal={setConfirmclear} func={clearListedProducts} id={'-1'} setId={setDeleteid} message="Please confirm the deletion of all listed products"/>

                <div className="flex flex-col md:flex-row md:items-center flex-wrap justify-between gap-4 px-6 min-[3840px]:px-32 mb-6">
                    <div className="flex items-center gap-4 w-full md:w-auto flex-1 min-w-0 sm:min-w-80">
                            <input
                                autoFocus
                                type="text"
                                value={search}
                                onChange={(e: any) => setSearch(e.target.value)}
                                placeholder="Search by product name..."
                                className={`w-full h-12 border border-gray-300  px-3 py-2 text-sm bg-white rounded-2xl max-w-2xl ${poppins.className} `}
                                />
                        <button className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-(--tertiary) hover:border-(--tertiary) transition-colors cursor-pointer"
                            onClick={() => {
                                setFiltermodal(true);
                            }}
                        >
                            <IoFilterSharp size={20} />
                        </button>
                    </div>
                    <button
                        onClick={() => {setConfirmclear(true)}}
                        className="flex items-center gap-2 border border-red-800 bg-red-800 text-white h-12 px-6 rounded-xl font-semibold text-sm hover:opacity-80 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                        <HiOutlineTrash size={18} />
                        Clear Listed Products
                    </button>
                    <button
                        onClick={() => { setIemodal(true) }}
                        className="flex items-center gap-2 border border-gray-300 hover:border-(--tertiary) text-gray-500 bg-white hover:text-(--tertiary) h-12 px-6 rounded-xl font-semibold text-sm transition-opacity whitespace-nowrap cursor-pointer"
                    >
                        <MdOutlineImportExport size={18} />
                        export / import Data
                    </button>
                    <button
                        onClick={() => { setApmodal(true) }}
                        className="flex items-center gap-2 bg-(--tertiary) text-white h-12 px-6 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                        <HiOutlinePlus size={18} />
                        Add Product
                    </button>
                </div>

                <div className="mx-6 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 p-6 shadow-sm overflow-hidden my-3">
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-187.5 text-left border-collapse">
                            <thead>
                                <tr className={`${poppins.className} border-b border-gray-200`}>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider px-2 min-h-30">Product Name</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider px-2 min-h-30">Category</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider px-2 min-h-30">Status</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right px-2 min-h-30">Quantity</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right px-2 min-h-30">Price</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-center px-2 min-h-30">Verified</th>
                                    <th className="text-xs text-gray-500 pb-4 font-semibold uppercase tracking-wider text-right px-2 min-h-30">Actions</th>
                                </tr>
                            </thead>
                            <motion.tbody 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ ease: 'easeInOut', duration: 0.4 }}
                                className="divide-y divide-gray-100">
                                {products?.map(p => {
                                    const status = getStatus(p.quantity);
                                    return (
                                        <motion.tr initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: 'easeInOut', duration: 0.4 }} key={p.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="py-5 pl-2">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-(--tertiary) border border-gray-200">
                                                        <HiOutlineArchiveBox size={20} />
                                                    </div>
                                                    <div>
                                                        <p className={`${poppins.className} text-sm font-medium`}>{p.name}</p>
                                                        <p className={`${inter.className} text-xs text-gray-500`}>{p.form}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5">
                                                <span className={`${inter.className} text-sm text-gray-500`}>{p.category}</span>
                                            </td>
                                            <td className="py-5">
                                                <span className={`${poppins.className} inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="py-5 text-right pr-4">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={p.quantity}
                                                    onChange={(e) => {
                                                        const rawValue = e.target.value;
                                                        const quantity = rawValue === "" ? NaN : parseInt(rawValue, 10);
                                                        setProducts(prev => prev.map(item => item.id === p.id ? {...item, quantity: Number.isNaN(quantity) ? 0 : quantity} : item));

                                                        const old_timeout = timer.current.findIndex(time => time.id === p.id);

                                                        if (old_timeout !== -1)
                                                        {
                                                            clearTimeout(timer.current[old_timeout].timer)
                                                            timer.current.splice(old_timeout, 1);
                                                        }

                                                        if (Number.isNaN(quantity) || quantity < 0)
                                                                return ;
                                                        
                                                        timer.current.push({id: p.id,
                                                            timer: setTimeout(() => updateQuantity(p.id, quantity), 500)});
                                                    }}
                                                    className="w-20 text-right text-sm bg-transparent border border-gray-300 rounded-md py-1 px-2 focus:border-(--tertiary) focus:ring-1 focus:ring-(--tertiary) outline-none transition-all"
                                                />
                                            </td>
                                            <td className={`${inter.className} py-5 text-right text-sm`}>
                                                {Number(p.ppm_price).toFixed(2)} DH
                                            </td>
                                            <td className="py-5 text-center">
                                                {p.verified
                                                    ? <HiOutlineCheckCircle className="inline text-(--tertiary)" size={20} title="Verified by our team" />
                                                    : <HiOutlineClock className="inline text-orange-600" size={20} title="Unverified — pending review by our team" />
                                                }
                                            </td>
                                            <td className="py-5 text-right pr-2">
                                                <button
                                                    onClick={() => { setDeleteid(p.id); setConfirmmodal(true) }}
                                                    className="text-gray-400 hover:text-red-600 transition-colors opacity-100 p-2 rounded-full hover:bg-red-50 cursor-pointer"
                                                >
                                                    <HiOutlineTrash size={18} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                                {products?.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className={`${inter.className} pt-10 pb-7 text-center text-sm text-gray-500`}>
                                            {search ? "No products match your search.": "No product is listed yet"}
                                        </td>
                                    </tr>
                                )}
                            </motion.tbody>
                        </table>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200 flex items-center justify-between">
                        <p className={`${inter.className} text-xs text-gray-500`}>Showing {page} of {totalpages} pages</p>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 border border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 transition-colors text-xs disabled:opacity-50 disabled:cursor-default cursor-pointer"  disabled={page <= 1}
                            onClick={() => setPage(prev => prev - 1)}
                            >Prev</button>
                            <button className="px-3 py-1 border border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 transition-colors text-xs disabled:opacity-50 disabled:cursor-default cursor-pointer" disabled={page >= totalpages}
                            onClick={() => setPage(prev => prev + 1)}
                            >Next</button>
                        </div>
                    </div>
                </div>
            </Template>
        </div>
    );
}