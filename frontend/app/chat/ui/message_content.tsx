import {Message} from "./conversation";
import Image from "next/image";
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
                <Image
                    src={imageUrl}
                    alt="Shared"
                    width={500}
                    height={500}
                    unoptimized
                    loading="eager"
                    className="cursor-pointer max-w-full max-h-full object-contain"
                    style={{ width: "auto", height: "auto" }}
                    onClick={() => setIsImageMaximized(true)}
                    onError={() => setFailedImageUrl(imageUrl)}
                />
                {isImageMaximized && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                        onClick={() => setIsImageMaximized(false)}
                    >
                        <Image
                            src={imageUrl}
                            alt="Shared"
                            width={1200}
                            height={1200}
                            unoptimized
                            className="max-h-full max-w-full object-contain"
                            style={{ width: "auto", height: "auto" }}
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
        return (
            <a className="text-blue-500 hover:underline" href={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${message.content}`} download target="_blank" rel="noopener noreferrer">
                {message.title ?? "Download File"}
            </a>
        );
    }
    else
    {
        return (<div>Unsupported message type</div>);
    }
}