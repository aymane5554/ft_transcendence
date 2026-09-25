import {Message} from "./conversation";
import Image from "next/image";

export function MessageContent({ message }: { message: Message }) {
    
    if (message.type === "image")
    {
        return (
            <Image
                src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/file/${message.content}`}
                alt="Shared"
                width={500}
                height={500}
                unoptimized
            />
        );
    }
    else if (message.type === "audio")
    {
        return (<audio controls src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/file/${message.content}`} />);
    }
    else if (message.type === "chat")
    {
        return (<div className="whitespace-pre-wrap">{message.content}</div>);
    }
    else if (message.type === "application")
    {
        return (
            <a className="text-blue-500 hover:underline" href={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/file/${message.content}`} download target="_blank" rel="noopener noreferrer">
                {message.title ?? "Download File"}
            </a>
        );
    }
    else
    {
        return (<div>Unsupported message type</div>);
    }
}