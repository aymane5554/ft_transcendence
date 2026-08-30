import Image from "next/image";
import { useEffect, useRef } from "react";
import { ConversationClass } from "./sidebar";
import { MessageContent } from "./message_content";
import { Message } from "./conversation";

export default function MessagesBlock({ socketRef, conversation, messages, setMessages, status, setNews }:{ 
    socketRef: React.RefObject<WebSocket | null>;
    conversation: ConversationClass;
    messages: Map<string, Message[]>;
    setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>;
    status: Map<string, string>;
    setNews: React.Dispatch<React.SetStateAction<Map<string, number>>> })
{
    const messageListRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight});
    }, [conversation.id, messages]);

    return(
        <div ref={messageListRef} className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] p-4">
        {messages.get(conversation.id)?.map((message, index) => {
        const messageKey = `${message.id || 'unknown'}-${index}`;
        return (
        <div key={messageKey + "-container"} className="flex w-full flex-col">
        {
        (index === 0 || messages.get(conversation.id)![index - 1].date.getDate() !== message.date.getDate()) ? (
            <div key={messageKey + "-date"} className="mb-2 flex w-full justify-center">
                <span className="bg-[#eaebed] px-4 py-1 text-sm text-slate-500 shadow-sm m-3">
                    {message.date.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
            </div>
        ) : (<></>)
        }
        {
        message.senderId !== conversation.receiverId ?
        (
            <div key={messageKey} className="mb-1 flex w-full flex-row-reverse items-end gap-3">
                {
                    (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                        <Image src="/avatar.jpg" alt="Avatar" width={50} height={50} className="h-10 self-start w-10 shrink-0 rounded-full object-cover" />):
                    (
                        <div className="h-10 self-start w-10 shrink-0 rounded-full object-cover"></div>
                    )
                }
                <div className="min-w-0 w-[100%] flex flex-col items-end">
                    <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-[#c2e9d4] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                        {
                            (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                                <span className="mb-2 block text-right font-semibold">{localStorage.getItem('user_firstname')} {localStorage.getItem('user_lastname')}</span>
                            ): (<></>)
                        }
                        <MessageContent message={message} />
                    </div>
                {
                    (!message.error) ? (
                        (index === messages.get(conversation.id)!.length - 1 || messages.get(conversation.id)![index + 1].senderId !== message.senderId || messages.get(conversation.id)![index + 1].date.getTime() - message.date.getTime() > 60000) ? (
                        <span className="mt-1 text-xs text-slate-500 flex-1 flex gap-1 items-center">
                        {message.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        ) : (<></>)
                    )
                    : (
                        <span className="mt-1 text-red-500 text-xs flex-1 flex gap-1 items-center">
                        message was not sent
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="red" className="bi bi-exclamation-circle-fill" viewBox="0 0 16 16">
                            <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4m.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2"/>
                        </svg>
                        </span>
                    )
                }
                </div>
            </div>
        ) : 
        (
            <div key={messageKey} className="mb-1 flex w-full items-end gap-3">
                {
                    (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000)
                    ? (
                        <Image src="/avatar.jpg" alt="Avatar" width={50} height={50} className=" self-start h-10 w-10 shrink-0 rounded-full object-cover" />
                    )
                    : (
                        <div className="h-10 self-start w-10 shrink-0 rounded-full object-cover"></div>
                    )
                }
                <div className="min-w-0 w-[100%] flex flex-col items-start">
                    <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-[#eaebed] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                        {
                        (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                            <span className="mb-2 block font-semibold">{conversation?.name}</span>
                        ): (<></>)
                        }
                        <MessageContent message={message} />
                    </div>
                {
                    (index === messages.get(conversation.id)!.length - 1 || messages.get(conversation.id)![index + 1].senderId !== message.senderId || messages.get(conversation.id)![index + 1].date.getTime() - message.date.getTime() > 60000) ? (
                        <span className="mt-1 text-xs text-slate-500 flex-1 flex gap-1 items-center">
                            {message.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    ) : (<></>)
                }
                </div>
            </div>
        )}
        </div>
        );
        })}
        </div>
    )
}