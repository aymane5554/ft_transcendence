import Image from "next/image"
import Map from "./Map"
export default function Home()
{
    return(
        <>
        <section className="relative min-h-[600px] overflow-hidden">
            <div className="absolute inset-0 h-200 sm:bg-[url('/ssf.jpg')] sm:bg-cover  sm:bg-right sm:[mask-image:linear-gradient(to_left,black_20%,transparent_80%)]"></div>
            <div className="relative z-4 p-8 pt-10 sm:pt-30 w-full md:w-2/3 ">
                <span className="p-2 bg-green-200 rounded-3xl bold">✔️ VERIFIED PHARMACY NETWORK</span>
                <h1 className="pt-4 text-3xl" >Instant Access to </h1>
                <h1 className="text-3xl text-green-600">Open Pharmacies </h1>
                <p className="py-10 text-mist-900">Locate 24/7 pharmacies in your area. Real-time availability, medication stock checks, and direct pharmacist consultations when you need them most.</p>
                <div className="flex flex-col gap-4 sm:flex-row">
                    <button className="py-4 px-10 bg-green-700 text-white text-xl">Find Nearby</button>
                    <button className="py-4 px-8 bg-green-200 text-xl text-mist-400">List My Pharmacy</button>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 mt-8 border-t border-mist-400 pt-4">
                    <div className="flex align-center gap-3">
                        <img src="/clock-icon.svg" className="w-6" alt="" />
                        <span className="text-mist-500">Real-time open Hours</span>  
                    </div>
                    <div className="flex align-center gap-3">
                        <img src="/hospital-icon.svg" className="w-6" alt="" />
                        <span className="text-mist-500">Live stock updates</span>  
                    </div>
                    <div className="flex align-center gap-3">
                        <img src="/setting-icon.svg" className="w-6" alt="" />
                        <span className="text-mist-500">Real-time open Hours</span>  
                    </div>
                </div>
            </div>
        </section>
         
         <section className="flex flex-col justify-center sm:flex-row gap-4  sm:pt-4">
            <div className="border border-mist-300 rounded-xl mx-4 py-4 px-3">
                <p className="text-xl text-green-800">CONSULTATION</p>
                <p className="bold text-xl py-3">Talk to a Pharmacist</p>
                <p className="text-mist-700 pb-4">Confidential advice on medications and general health concerns via secure video chat.</p>
                <a href="" className="text-green-700 text-xl">Book Session</a>
            </div>
            <div className="bg-green-800 sm:rounded-xl mx-4 p-8">
                <h1 className="text-3xl text-white bold" >Emergency Medication Access</h1>
                <p className="text-white pt-8">Our network prioritizes urgent prescription needs with express fulfillment services at selected 24/7 locations.</p>
            </div>
         </section>
            

        </>
    )
}