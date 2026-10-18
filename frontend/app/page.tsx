import { getHomeData } from "@/lib/home";
import PharmacyActions from "@/components/PharmacyActions";
import Errortoast from "@/components/ErrorToast";


export default async function Home() {
    const {userRole, pharmacyRequest, pharmacyCount, listedProducts} = await getHomeData();

    return (
        <>
        <Errortoast />
        <div className="flex-1">
            <div className=" min-h-[200px] flex flex-col bg-[url('/background.jpeg')] bg-cover bg-center bg-no-repeat px-6 py-10 shadow-sm sm:min-h-[250px] sm:px-10 sm:py-14 lg:px-14">
                <div className="max-w-3xl rounded-3xl  p-6 sm:p-8">
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                        Instant access to
                        <span className="mt-3 block text-emerald-600">
                            care that never sleeps.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                        Locate pharmacies nearby, compare live
                        availability, check medication stock in real time,
                        and speak with a licensed pharmacist whenever you
                        need trusted guidance.
                    </p>

                </div>
                {userRole === "pharmacy" && (
                    <div className="max-w-xl">
                        <PharmacyActions pharmacyRequest={pharmacyRequest} />
                    </div>
                )}

            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 p-5">
                {[
                    {
                        icon: "location_on",
                        title: "Nearby pharmacies",
                        label: "find open pharmacies",
                    },
                    {
                        icon: "inventory_2",
                        title: "Real-time stock",
                        label: "see what's available",
                    },
                    {
                        icon: "person",
                        title: "Pharmacist advice",
                        label: "chat when you need help",
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-sm"
                    >
                        <div className="px-3 py-3 rounded-full bg-green-100">
                            <span className="material-symbols-outlined text-green-900">
                                {item.icon}
                            </span>
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className=" font-semibold ">
                                {item.title}
                            </div>
                            <div className="text-mist-500 text-sm">
                                {item.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="sm:mx-10 flex flex-col rounded-xl border border-slate-200 bg-white sm:min-h-[300px] bg-no-repeat bg-center bg-cover p-6 shadow-sm bg-[url('/map-background.jpeg')]">
                <h3 className="mt-4 text-3xl font-bold text-slate-900">
                    Pharmacy finder
                </h3>

                <p className="mt-3 text-lg max-w-md leading-10 text-slate-500">
                    Use your location to discover the cosest pharmacies, check their stock and get directions
                </p>

                <a
                    href="/open_pharmacies"
                    className="mt-auto flex w-fit items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    Explore map
                    <span className="material-symbols-outlined !text-base">
                        arrow_forward
                    </span>
                </a>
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
                        value: listedProducts,
                        icon: "pill",
                        label: "Listed Medicaments",
                    }
                ].map((stat) => (
                <div
                    key={stat.label}
                    className="flex items-start justify-between rounded-2xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm "
                >
                <div>
                    <p className="text-3xl font-black text-slate-900">
                    {stat.value}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-600">
                    {stat.label}
                    </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ">
                    <span
                    aria-hidden="true"
                    className="material-symbols-outlined !text-2xl text-emerald-600 "
                    >
                    {stat.icon}
                    </span>
                </div>
                </div>
            ))}
            </div>
            <div className="sm:rounded-2xl mt-8 sm:mx-10 bg-slate-900 flex flex-col p-6 text-white bg-[url('/chat-background.jpeg')] min-h-[200px] bg-cover bg-center bg-no-repeat min-h-[220px]">
                    <h3 className="mt-4 text-3xl font-bold">
                        Pharmacist consult
                    </h3>

                    <p className="mt-3 text-base leading-8 max-w-md py-5 text-slate-300">
                        Speak with your local pharmacist for
                        prescriptions and stock updates.
                    </p>

                    <a
                        href="/chat"
                        className="mt-auto rounded-xl w-fit px-5 py-3 inline-flex items-center gap-2 text-sm font-semibold bg-emerald-500 hover:bg-emerald-700"
                    >
                        Chat with pharmacist
                        <span className="material-symbols-outlined !text-base">
                            arrow_forward
                        </span>
                    </a>
            </div>
            <div className="mt-10 grid gap-10 lg:items-center px-5">
                <div>
                    <p className="text-sm font-semibold uppercase text-emerald-700">
                        How it works
                    </p>

                    <div className="mt-8 space-y-4">
                        {[
                            {
                                title: "Search nearby",
                                text: "Filter medicaments by price and distance",
                            },
                            {
                                title: "Compare availability",
                                text: "See live stock before you leave home.",
                            },
                            {
                                title: "Don't waste time",
                                text: "Check Open pharmacies near you",
                            },
                        ].map((item, index) => (
                            <div
                                key={item.title}
                                className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-700">
                                    {index + 1}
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

            </div>
            
        </div>
        </>
    );
}