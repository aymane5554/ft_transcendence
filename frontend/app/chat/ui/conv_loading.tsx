export default function ConvLoading() {
    return (
        <div className="flex flex-1 flex-col gap-5 overflow-scroll bg-[#f8f9fb] p-4 animate-pulse">
            <div className="mx-auto h-4 w-24 rounded-full bg-slate-200/80" />
            <div className="flex w-full flex-row-reverse items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-16 w-[55%] max-w-[55%] rounded-2xl rounded-br-md bg-slate-200/90" />
            </div>
            <div className="flex w-full items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-14 w-[48%] max-w-[48%] rounded-2xl rounded-bl-md bg-slate-200/90" />
            </div>
            <div className="flex w-full flex-row-reverse items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-20 w-[58%] max-w-[58%] rounded-2xl rounded-br-md bg-slate-200/90" />
            </div>
            <div className="flex w-full items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-14 w-[44%] max-w-[44%] rounded-2xl rounded-bl-md bg-slate-200/90" />
            </div>
            <div className="flex w-full flex-row-reverse items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-24 w-[64%] max-w-[64%] rounded-2xl rounded-br-md bg-slate-200/90" />
            </div>
            <div className="flex w-full items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-16 w-[52%] max-w-[52%] rounded-2xl rounded-bl-md bg-slate-200/90" />
            </div>
            <div className="flex w-full items-end gap-3">
                <div className="h-10 w-10 shrink-0 self-start rounded-full bg-slate-200/90" />
                <div className="h-64 w-[52%] max-w-[52%] rounded-2xl rounded-bl-md bg-slate-200/90" />
            </div>
        </div>
    );
}
