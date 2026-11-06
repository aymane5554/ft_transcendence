export default function HomeSkeleton() {
    return (
        <div className="flex-1">

            <div className="min-h-[200px] flex flex-col bg-slate-200 px-6 py-10 sm:min-h-[250px] sm:px-10 sm:py-14 lg:px-14">
                <div className="max-w-3xl">
                    <div className="h-10 w-3/4 rounded-lg bg-slate-300 sm:h-12" />
                    <div className="mt-3 h-10 w-2/3 rounded-lg bg-slate-300 sm:h-12" />

                    <div className="mt-6 h-4 w-full max-w-xl rounded bg-slate-300" />
                    <div className="mt-3 h-4 w-5/6 max-w-xl rounded bg-slate-300" />
                    <div className="mt-3 h-4 w-2/3 max-w-xl rounded bg-slate-300" />
                </div>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2 md:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-sm"
                    >
                        <div className="h-12 w-12 shrink-0 rounded-full bg-slate-200" />
                        <div className="flex-1">
                            <div className="h-4 w-3/4 rounded bg-slate-200" />
                            <div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
                        </div>
                    </div>
                ))}
            </div>

            
            <div className="sm:mx-5 flex min-h-[300px] flex-col rounded-xl border border-slate-200 bg-slate-100 p-6 shadow-sm">
                <div className="mt-4 h-8 w-64 rounded bg-slate-200" />
                <div className="mt-5 h-4 w-full max-w-md rounded bg-slate-200" />
                <div className="mt-3 h-4 w-3/4 max-w-md rounded bg-slate-200" />
                <div className="mt-auto h-11 w-36 rounded-lg bg-slate-300" />
            </div>

            <div className="mt-8 grid gap-5 px-5 md:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="flex items-start justify-between rounded-2xl border border-slate-200 bg-slate-100 p-6"
                    >
                        <div className="flex-1">
                            <div className="h-9 w-20 rounded bg-slate-200" />
                            <div className="mt-3 h-4 w-40 rounded bg-slate-200" />
                        </div>
                        <div className="h-12 w-12 rounded-full bg-slate-200" />
                    </div>
                ))}
            </div>

            <div className="mt-8 flex min-h-[220px] flex-col bg-slate-200 p-6 sm:mx-5 sm:rounded-2xl">
                <div className="mt-4 h-8 w-64 rounded bg-slate-300" />
                <div className="mt-5 h-4 w-full max-w-md rounded bg-slate-300" />
                <div className="mt-3 h-4 w-3/4 max-w-md rounded bg-slate-300" />
                <div className="mt-auto h-11 w-48 rounded-xl bg-slate-300" />
            </div>

            
            <div className="mt-10 px-5">
                <div className="h-4 w-32 rounded bg-slate-200" />

                <div className="mt-8 space-y-4">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm"
                        >
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-200" />
                            <div className="flex-1">
                                <div className="h-5 w-40 rounded bg-slate-200" />
                                <div className="mt-3 h-3 w-full max-w-md rounded bg-slate-200" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}