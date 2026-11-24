import {Message} from "./conversation";
import { useState } from "react";

export function MessageContent({ message }: { message: Message }) {
    const [isImageMaximized, setIsImageMaximized] = useState(false);
    const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

    if (message.type === "image")
    {
        const imageUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${message.content}`;

        if (failedImageUrl === imageUrl)
        {
            return (
                <div className="flex items-center gap-2 rounded-lg border border-[#57b37a] bg-[#c2e9d4] px-3 py-2 text-sm font-medium text-[#0e6245]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M8 1.5a6.5 6.5 0 1 0 0 13A6.5 6.5 0 0 0 8 1.5M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0m.93 4.588-.35 3.507a.58.58 0 0 1-1.16 0l-.35-3.507a.93.93 0 1 1 1.86 0M8 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
                    </svg>
                    <span>Image couldn&apos;t load</span>
                </div>
            );
        }

        return (
            <>
                <img
                    src={imageUrl}
                    alt="Shared"
                    loading="lazy"
                    className="cursor-pointer object-contain"
                    onClick={() => setIsImageMaximized(true)}
                    onError={() => setFailedImageUrl(imageUrl)}
                />
                {isImageMaximized && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                        onClick={() => setIsImageMaximized(false)}
                    >
                        <img
                            src={imageUrl}
                            alt="Shared"
                            className="max-h-full max-w-full object-contain"
                            onError={() => setFailedImageUrl(imageUrl)}
                        />
                    </div>
                )}
            </>
        );
    }
    else if (message.type === "chat")
    {
        return (<div className="whitespace-pre-wrap">{message.content}</div>);
    }
    else if (message.type === "application")
    {
        const documentUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${message.content}`;
        const documentViewerUrl = `${documentUrl}`;
        const documentTitle = message.title ?? "Shared document";

        return (
            <section className="w-full min-w-[min(18rem,100%)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <header className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#c2e9d4] text-[#0e6245]">
                        <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zM9 1.5 12.5 5H10a1 1 0 0 1-1-1zM4 1h4v3a2 2 0 0 0 2 2h3v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1m1 7.5h6v1H5zm0 2h6v1H5z" />
                        </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800" title={documentTitle}>
                            {documentTitle}
                        </p>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">PDF document</p>
                    </div>
                    <a
                        href={documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${documentTitle} in a new tab`}
                        className="shrink-0 rounded-lg p-2 text-[#0e6245] transition hover:bg-[#c2e9d4] focus:outline-none focus:ring-2 focus:ring-[#57b37a] focus:ring-offset-1"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                            <path fillRule="evenodd" d="M8.636 3.5a.5.5 0 0 1 .5-.5H14a.5.5 0 0 1 .5.5v4.864a.5.5 0 0 1-1 0V4.707l-5.146 5.147a.5.5 0 0 1-.708-.708L12.793 4H9.136a.5.5 0 0 1-.5-.5" />
                            <path fillRule="evenodd" d="M3.5 2A1.5 1.5 0 0 0 2 3.5v9A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5V9a.5.5 0 0 0-1 0v3.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5H7a.5.5 0 0 0 0-1z" />
                        </svg>
                    </a>
                </header>
                <div className="bg-slate-100 p-2">
                    <iframe
                        className="h-[22rem] w-full rounded-lg border border-slate-200 bg-white shadow-inner sm:h-96"
                        src={documentViewerUrl}
                        title={documentTitle}
                    />
                </div>
            </section>
        );
    }
    else if (message.type == "send_error")
    {
        return (<div className="whitespace-pre-wrap">{message.content}</div>);
    }
    else
    {
        return (<div>Unsupported message type</div>);
    }
}