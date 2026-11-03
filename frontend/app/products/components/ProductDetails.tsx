import {type Medicament} from "../types/productPageTypes"
import { inter, poppins } from "../../fonts";

type ProductDetailsProps = {
    medicament: Medicament | null,
    setCurrent: React.Dispatch<React.SetStateAction<Medicament | null>>
}
export default function ProductDetails({medicament, setCurrent} : ProductDetailsProps)
{
    
    if (medicament === null)
        return null;

    const tauxRemboursement = medicament.products?.taux_remboursement;
    const baseRemboursement = medicament.products?.base_remboursement;
    const ppmPrice = medicament.products?.ppm_price;

    const hasTauxRemboursement = tauxRemboursement !== undefined && tauxRemboursement !== null;
    const hasBaseRemboursement = baseRemboursement !== undefined && baseRemboursement !== null;
    const hasPpmPrice = ppmPrice !== undefined && ppmPrice !== null;

    return(
        <div
            className={`${inter.className} fixed overflow-y-auto overscroll-contain flex items-center inset-0 z-50 backdrop-blur-sm p-8`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    setCurrent(null);
                }
            }}
        >
            <div className="m-auto w-full max-w-2xl border border-mist-300 rounded-2xl bg-white">
                   <div className="flex justify-end">
                        <span className="material-symbols-outlined !text-3xl text-red-900  m-1 cursor-pointer" onClick={() =>{
                            setCurrent(null);
                        }}>close</span>
                    </div>
                <div className="sm:flex sm:justify-between p-2 pl-6 pr-6 pb-4">
                    <div>
                        <div className="flex gap-2 items-center">
                            <h3 className={`${poppins.className} text-2xl font-bold tracking-wide`}>{medicament.products?.name}</h3>
                            {medicament.products?.verified &&
                                <span className="material-symbols-outlined shrink-0 text-base text-green-600 sm:text-lg">
                                    verified
                                </span>
                            }
                        </div>
                        <h4 className={`${inter.className} text-base tracking-wide text-mist-600 pt-1`}>
                            {medicament.products?.manufacturer ? <>
                                {medicament.products.manufacturer}
                            </> :
                                <>Manufacturer not provided</>
                            }
                        </h4>
                    </div>
                    <div className="hidden sm:block">
                        {
                            medicament.products?.is_reimbursable ?
                            <div className=" bg-green-200 p-2 text-base rounded-2xl">
                                Reimbursable
                            </div>
                            :
                            <div className="bg-red-100 p-2 text-red-900 text-base rounded-2xl flex gap-1">
                                <span className="material-symbols-outlined">
                                    block
                                </span>
                                Non Reimbursable
                            </div>
                        }
                    </div>
                </div>
                <hr className="text-mist-200"/>
                <div className="m-4 border border-mist-200 rounded-xl ">
                    <div className="text-xl p-3 font-bold flex items-center gap-2 text-green-900 bg-emerald-50 rounded-xl">
                        <span className="material-symbols-outlined">box</span>
                        Product Details:
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 pl-4 p-2">
                        {medicament.products?.form && (
                            <div className="flex gap-4 border-r border-mist-200">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">pill</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>Form </div>
                                    <span>{medicament.products.form}</span>
                                    
                                </div>
                            </div>
                        )}
                        {medicament.products?.dosage && (
                            <div className="flex gap-4">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">pill</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>dosage </div>
                                    <span>{medicament.products.dosage}</span>
                                    
                                </div>
                            </div>
                        )}
                        {medicament.products?.amm_number && (
                            <div className="flex gap-4 sm:col-span-2 border-t border-mist-200 pt-3">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">barcode</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>Amm Number </div>
                                    <span>{medicament.products.amm_number}</span>
                                    
                                </div>
                            </div>
                        )}
                    </div>

                </div>
                 <div className="m-4 border border-mist-200 rounded-xl">
                    <div className={`${poppins.className} text-xl p-3 font-bold flex items-center gap-2 text-green-900 bg-emerald-50 rounded-xl`}>
                        <span className="material-symbols-outlined">storefront</span>
                        Pharmacy Details:
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 p-2 pl-4 ">
                        {medicament.pharmacies?.name && (
                             <div className="flex gap-4">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">storefront</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>Name</div>
                                    <span>{medicament.pharmacies.name}</span>      
                                </div>
                            </div>
                        )}
                        {medicament.pharmacies?.phone && (
                            <div className="flex gap-4">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">phone_in_talk</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>Phone</div>
                                    <span>{medicament.pharmacies.phone}</span>      
                                </div>
                            </div>
                        )}
                        {medicament.pharmacies?.city && (
                            <div className="flex gap-4">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">location_on</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>City</div>
                                    <span>{medicament.pharmacies.city}</span>      
                                </div>
                            </div>
                        )}
                        {medicament.pharmacies?.region && (
                            <div className="flex gap-4">
                                 <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">map</span>
                                <div className="flex flex-col gap-2">
                                    <div className={`${poppins.className} font-bold text-mist-500`}>Region</div>
                                    <span>{medicament.pharmacies.region}</span>      
                                </div>
                            </div>
                        )}
                    </div>
                 </div>
                 
                 <div className="m-4 border border-mist-200 rounded-xl">
                    <div className={`${poppins.className} text-xl p-3 font-bold flex items-center gap-2 text-green-900 bg-emerald-50 rounded-xl`}>
                        <span className="material-symbols-outlined">database</span>
                        Availability:
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 p-2 pl-4">
                        
                        <div className="flex gap-4">
                                <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">box</span>
                            <div className="flex flex-col gap-2">
                                <div className={`${poppins.className} font-bold text-mist-500`}>quantity</div>
                                <span>{medicament.quantity}</span>      
                            </div>
                        </div>
                    
                        {hasTauxRemboursement && (
                                <div className="flex gap-4">
                                    <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">percent</span>
                                    <div className="flex flex-col gap-2">
                                        <div className={`${poppins.className} font-bold text-mist-500`}>Taux remboursement</div>
                                        <span>{tauxRemboursement} %</span>
                                    </div>
                                </div>
                        )}
                        {hasBaseRemboursement && (
                                <div className="flex gap-4">
                                    <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">payments</span>
                                    <div className="flex flex-col gap-2">
                                        <div className={`${poppins.className} font-bold text-mist-500`}>Base remboursement</div>
                                        <span>{baseRemboursement} dh</span>
                                    </div>
                                </div>
                        )}
                        {hasPpmPrice && (
                            <div className="flex gap-4">
                                    <span className=" w-6 h-6 material-symbols-outlined bg-mist-100 rounded-full">attach_money</span>
                                    <div className="flex flex-col gap-2">
                                        <div className={`${poppins.className} font-bold text-mist-500`}>PPM price</div>
                                        <span>{ppmPrice} dh</span>
                                    </div>
                                </div>
                        )}
                    </div>
                 </div>
                 
            </div>
        
        </div>
    )
}