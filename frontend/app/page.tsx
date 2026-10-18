import { getHomeData } from "@/lib/home";
import PharmacyActions from "@/components/PharmacyActions";
import Errortoast from "@/components/ErrorToast";
import { PiChatsBold } from "react-icons/pi";
import { TbMapPinCheck } from "react-icons/tb";
import { MdOutlineEmergency, MdOutlineNearMe, MdMoreTime } from "react-icons/md";
import { FaPrescriptionBottleMedical } from "react-icons/fa6";


export default async function Home() {
    const {userRole, pharmacyRequest, pharmacyCount} = await getHomeData();

    return (
        <>
        <Errortoast />
        <div className="flex-1">
            <div className="mx-auto pb-16">
                <div className="flex flex-col bg-[url('/background.jpg')] bg-cover bg-center bg-no-repeat px-6 py-10 shadow-sm sm:min-h-150 sm:px-10 sm:py-14 lg:px-14 relative">
                    <div className="absolute inset-0 bg-linear-to-r from-black/40 via-black/20 to-transparent" />
                    <div className="max-w-3xl rounded-3xl  p-6 sm:p-8 z-10">
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl z-10">
                            Instant access to
                            <span className="mt-3 block text-emerald-600">
                                care that never sleeps.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-2xl text-base leading-8 text-white sm:text-lg z-10">
                            Locate pharmacies nearby, compare live
                            availability, check medication stock in real time,
                            and speak with a licensed pharmacist whenever you
                            need trusted guidance.
                        </p>

                    </div>
                    {userRole === "pharmacy" && (
                        <div className=" max-w-xl z-10 px-5">
                            <PharmacyActions pharmacyRequest={pharmacyRequest} />
                        </div>
                    )}

                    <div className="mt-auto hidden sm:flex flex-wrap gap-4 pt-8 px-5 z-10">
                        {[
                            {
                                icon: "schedule",
                                label: "Real-time hours",
                            },
                            {
                                icon: "inventory_2",
                                label: "Live stock checks",
                            },
                            {
                                icon: "person",
                                label: "Pharmacist guidance",
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 text-emerald-700 shadow-sm backdrop-blur-sm"
                            >
                                <span className="material-symbols-outlined text-emerald-600">
                                    {item.icon}
                                </span>

                                <span className="text-sm font-semibold sm:text-base">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-8 grid  md:grid-cols-3 px-5 gap-5 ">
                    {[
                        {
                            value: "24/7",
                            icon: "handshake",
                            label: "Round-the-clock availability",
                        },
                        {
                            value: pharmacyCount,
                            icon: "storefront",
                            label: "Verified local pharmacies",
                        },
                        {
                            value: "24/7",
                            icon: "handshake",
                            label: "Medicaments available",
                        }
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-emerald-50 p-6 shadow-sm rounded-2xl "
                        >
                            <p className="text-3xl font-black text-slate-900">
                                {stat.value}
                            </p>

                            <p className="mt-3 text-sm text-slate-600">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-10 grid gap-10 lg:items-center px-5">
                    <div>
                        <p className="text-sm font-semibold uppercase text-emerald-700">
                            How it works
                        </p>

                        <div className="mt-8 space-y-4">
                            {[
                                {
                                    icon: <MdOutlineNearMe />,
                                    title: "Search nearby",
                                    text: "Filter medicaments by price and distance",
                                },
                                {
                                    icon: <FaPrescriptionBottleMedical />,
                                    title: "Compare availability",
                                    text: "See live stock before you leave home.",
                                },
                                {
                                    icon: <MdMoreTime />,
                                    title: "Don't waste time",
                                    text: "Check Open pharmacies near you",
                                },
                            ].map((item, index) => (
                                <div
                                    key={item.title}
                                    className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-700">
                                        {item.icon}
                                    </div>

                                    <div>
                                        <p className="text-lg font-semibold text-slate-900">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-sm leading-6 text-slate-600">
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <span className="material-symbols-outlined !text-3xl text-emerald-600">
                                <TbMapPinCheck />
                            </span>

                            <h3 className="mt-4 text-2xl font-bold text-slate-900">
                                Pharmacy finder
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                Discover nearby pharmacies with transparent
                                hours, and stock updates.
                            </p>

                            <a
                                href="/open_pharmacies"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700"
                            >
                                Explore map
                                <span className="material-symbols-outlined !text-base">
                                    arrow_forward
                                </span>
                            </a>
                        </div>

                        <div className="rounded-2xl bg-slate-900 p-6 text-white">
                            <span className="material-symbols-outlined !text-3xl text-emerald-300">
                                <PiChatsBold />
                            </span>

                            <h3 className="mt-4 text-2xl font-bold">
                                Pharmacist consult
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-slate-300">
                                Speak with your local pharmacist for
                                prescriptions and stock updates.
                            </p>

                            <a
                                href="/chat"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300"
                            >
                                Chat with pharmacist
                                <span className="material-symbols-outlined !text-base">
                                    arrow_forward
                                </span>
                            </a>
                        </div>

                        <div className="rounded-3xl bg-emerald-600 p-6 text-white shadow-lg md:col-span-2">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm uppercase text-emerald-100">
                                        Emergency support
                                    </p>

                                    <h3 className="mt-3 text-3xl font-black">
                                        Medication access when it matters most.
                                    </h3>
                                </div>

                                <span className="material-symbols-outlined text-4xl! text-emerald-100">
                                    <MdOutlineEmergency />
                                </span>
                            </div>

                            <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50">
                                Our network prioritizes urgent prescription
                                fulfillment and on-call pharmacist guidance at
                                selected 24/7 locations.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-10 pb-6 px-5">
                    <div className="rounded-xl bg-green-900 px-8 py-10 text-white lg:px-10">
                        <p className="text-sm font-semibold uppercase text-emerald-200">
                            Ready when you are
                        </p>

                        <h2 className="mt-3 text-4xl font-black">
                            Find fast, reliable care in minutes.
                        </h2>
                    </div>
                </div>
            </div>
        </div>
        </>
    );
}