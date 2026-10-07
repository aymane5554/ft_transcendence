import {Message} from "./conversation";
import Image from "next/image";
import { useState } from "react";

export function MessageContent({ message }: { message: Message }) {
    const [isImageMaximized, setIsImageMaximized] = useState(false);
    
    if (message.type === "image")
    {
        return (
            <>
                <Image
                    src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${message.content}`}
                    alt="Shared"
                    width={500}
                    height={500}
                    unoptimized
                    className="cursor-pointer max-w-full max-h-full object-contain"
                    onClick={() => setIsImageMaximized(true)}
                />
                {isImageMaximized && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                        onClick={() => setIsImageMaximized(false)}
                    >
                        <Image
                            src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${message.content}`}
                            alt="Shared"
                            width={1200}
                            height={1200}
                            unoptimized
                            className="max-h-full max-w-full object-contain"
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