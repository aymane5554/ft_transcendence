import { div } from "framer-motion/client";
import {type Medicament} from "./types/productPageTypes"

type ProductDetailsProps = {
    medicament: Medicament | null,
    setCurrent: React.Dispatch<React.SetStateAction<Medicament | null>>
}
export default function ProductDetails({medicament, setCurrent} : ProductDetailsProps)
{
    console.log(medicament)
    if (medicament === null)
        return;
    return(
        <div className="fixed flex items-center inset-0 z-50 backdrop-blur-sm">
            <div className="m-auto w-full max-w-2xl border bg-white">
                   <div className="flex justify-end">
                        <span className="material-symbols-outlined !text-3xl text-red-900  m-1 cursor-pointer" onClick={() =>{
                            setCurrent(null);
                        }}>close</span>
                    </div>
                <div className="sm:flex sm:justify-between p-2 pt-4 pb-4">
                    <div className="flex gap-2 items-center">
                        <h3 className="text-2xl">{medicament.products?.name}</h3>
                        {medicament.products?.verified &&
                            <span className="material-symbols-outlined shrink-0 text-base text-green-600 sm:text-lg">
                                verified
                            </span>
                        }
                    </div>
                    <div className="hidden sm:block">
                        {
                            medicament.products?.is_reimbursable ?
                            <div className=" bg-green-200 p-2 text-base rounded-2xl">
                                Reimbursable
                            </div>
                            :
                            <div className="bg-red-200 p-2 text-base rounded-2xl">
                                Non Reimbursable
                            </div>
                        }
                    </div>
                </div>
                <hr />
                <div>
                    <div className="text-xl p-3 font-bold">
                        Product Details:
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 pl-4 p-2">
                        {medicament.products?.form && (
                            <div className="flex flex-col gap-2">
                                <div className="font-bold">Form </div>
                                <span>{medicament.products.form}</span>
                            </div>
                        )}
                        {medicament.products?.dosage && (
                            <div className="flex flex-col gap-2">
                                <div className="font-bold">Dosage </div>
                                <span>{medicament.products.dosage}</span>
                            </div>
                        )}
                        {medicament.products?.amm_number && (
                            <div className="flex flex-col gap-2">
                                <div className="font-bold">amm_number </div>
                                <span>{medicament.products.amm_number} </span>
                            </div>
                        )}
                    </div>

                </div>
                 <hr />
                 <div className="text-xl p-3 font-bold">
                    Pharmacy Details:
                 </div>
                 <div className="grid sm:grid-cols-2 gap-3 p-2 pl-4 ">
                    {medicament.pharmacies?.name && (
                        <div className="flex flex-col gap-2">
                            <div className="font-bold">Name </div>
                            <span>{medicament.pharmacies.name}</span>
                        </div>
                    )}
                    {medicament.pharmacies?.phone && (
                        <div className="flex flex-col gap-2">
                            <div className="font-bold">Phone </div>
                            <span>{medicament.pharmacies.phone}</span>
                        </div>
                    )}
                    {medicament.pharmacies?.city && (
                        <div className="flex flex-col gap-2">
                            <div className="font-bold">City </div>
                            <span>{medicament.pharmacies.city}</span>
                        </div>
                    )}
                    {medicament.pharmacies?.region && (
                        <div className="flex flex-col gap-2">
                            <div className="font-bold">Region </div>
                            <span>{medicament.pharmacies.region}</span>
                        </div>
                    )}
                 </div>
                 <hr />
                 <div className="text-xl p-3 font-bold">
                    Availability:
                 </div>
                 <div className="grid sm:grid-cols-2 gap-3 p-2 pl-4">
                    
                    <div className="flex flex-col gap-2">
                        <div className="font-bold">Quantity </div>
                        <span>{medicament.quantity} </span>
                    </div>
                   
                    {medicament.products?.taux_remboursement && (
                            <div className="flex flex-col gap-2">
                                <div className="font-bold">Taux remboursement </div>
                                <span>{medicament.products.taux_remboursement} %</span>
                            </div>
                    )}
                    {medicament.products?.base_remboursement && (
                            <div className="flex flex-col gap-2">
                                <div className="font-bold">Base remboursement </div>
                                <span>{medicament.products.base_remboursement} Dh</span>
                            </div>
                    )}
                    {medicament.products?.ppm_price && (
                        <div className="flex flex-col gap-2">
                            <div className="font-bold">PPM price </div>
                            <span>{medicament.products.ppm_price} Dh</span>
                        </div>
                    )}
                 </div>
            </div>
        
        </div>
    )
}