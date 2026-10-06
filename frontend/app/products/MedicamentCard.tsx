import {type Medicament} from "./types/productPageTypes"

type MedicamentCardProps = {
    medicament: Medicament,
}

export default function MedicamentCard({medicament} : MedicamentCardProps )
{
    return (
        <div
            className="flex flex-col gap-5 rounded-xl border border-mist-300 p-6 lg:flex-row lg:p-10"
              >
                <img src="/pic.jpg" alt="" className="h-40 w-full rounded-lg object-cover lg:w-40 lg:flex-none" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex gap-2 items-center">
                        <h3 className="text-3xl">{medicament.products?.name}</h3>
                        {medicament.products?.verified && (
                          <span className="material-symbols-outlined text-green-600">verified</span>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 py-3 text-xl pb-4 xl:flex-row">
                        <div className="flex gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 10.5V21h18V10.5M3 10.5 5.25 3h13.5L21 10.5M3 10.5c0 1.657 1.343 3 3 3s3-1.343 3-3c0 1.657 1.343 3 3 3s3-1.343 3-3c0 1.657 1.343 3 3 3s3-1.343 3-3M9 21v-6h6v6"
                            />
                          </svg>
                          <h3>{medicament.pharmacies?.name}</h3>
                        </div>

                        <div className="flex gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-6 h-6 text-green-600"
                          >
                            <path d="M13.5 4.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM10.9 7.2c.2-.7.9-1.2 1.6-1.2.4 0 .8.1 1.1.4l3.7 2.8c.5.4.6 1.1.2 1.6-.4.5-1.1.6-1.6.2l-2.4-1.8-.7 3.2 2.7 2.2c.3.2.5.5.5.9l.5 4.9c.1.7-.4 1.3-1.1 1.4-.7.1-1.3-.4-1.4-1.1l-.4-4.3-1.8-1.5-1.3 5.5c-.2.7-.9 1.1-1.5.9-.7-.2-1.1-.9-.9-1.5l1.8-7.6.5-2.4-2.1 1.7-1.3 2.5c-.3.6-1 .8-1.6.5-.6-.3-.8-1-.5-1.6l1.5-2.9c.1-.2.2-.3.4-.5l4.1-3.3Z" />
                          </svg>
                          <div>{medicament.pharmacies?.city}</div>
                        </div>
                      </div>
                    </div>
                    <h1 className="text-green-900 font-bold text-2xl lg:pt-1">
                      {medicament.products?.ppm_price} Dhs
                    </h1>
                  </div>
                  <hr className="text-mist-400 my-4" />
                  <div className="flex flex-col gap-4 mt-8 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-row gap-2">
                      {Number(medicament.quantity ?? 0 ) < 10 ? (
                        <div className="px-4 py-2 bg-red-200 text-l rounded-xl">Low stock</div>
                      ) : medicament.in_stock ? (
                        <div className="px-4 py-2 bg-mist-200 text-l rounded-xl">In stock</div>
                      ) : (
                        <div className="px-4 py-2 bg-red-700 text-white text-l rounded-xl">No stock</div>
                      )}
                    </div>
                    <button className="bg-green-900 text-xl text-white px-8 py-2 rounded-xl cursor-pointer">
                      Reserve
                    </button>
                  </div>
                </div>
              </div>
    )
}