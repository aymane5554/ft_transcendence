import { ConversationClass } from "./sidebar";
import { MessageContent } from "./message_content";
import { Message } from "./conversation";
import Image from "next/image";
import { deleteMessage } from "../lib/libconv";
import type { ChatUser } from "../page";

export default function MessageComponent({message, index, messages, conversation, dbRef, setMessages, socketRef, user}:
    {message: Message, index: number, messages: Map<string, Message[]>,
        conversation: ConversationClass, dbRef: any | null,
        setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>,
        socketRef: React.RefObject<WebSocket | null>, user: ChatUser})
{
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
        <div key={messageKey} className="group mb-1 flex w-full flex-row-reverse items-end gap-3">
            {
                (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                    <Image src={user.avatar_id ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${user.avatar_id}` : '/avatar.jpg'} alt="Avatar" width={50} height={50} unoptimized className="h-10 self-start w-10 shrink-0 rounded-full object-cover" />):
                (
                    <div className="h-10 self-start w-10 shrink-0 rounded-full object-cover"></div>
                )
            }
            <div className="min-w-0 max-w-[100%] flex flex-col items-end">
                <div className="max-w-[100%] flex flex-row-reverse"> 
                    {
                        (message.type === "image") ? (
                            <div className="max-w-[80%] md:max-w-[50%] lg:max-w-[40%] min-w-[10rem] md:min-w-[18rem] rounded-2xl rounded-tr-sm bg-[#c2e9d4] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                                {
                                    (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                                        <span className="mb-2 block text-right font-semibold">{user.first_name} {user.last_name}</span>
                                    ): (<></>)
                                }
                                <MessageContent message={message} />
                            </div>
                        ) : (
                            <div className="max-w-[95%] rounded-2xl rounded-tr-sm bg-[#c2e9d4] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                                {
                                    (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                                        <span className="mb-2 block text-right font-semibold">{user.first_name} {user.last_name}</span>
                                    ): (<></>)
                                }
                                <MessageContent message={message} />
                            </div>
                        )
                    }
                    <button onClick={() => deleteMessage(message.id, conversation, dbRef, setMessages, socketRef)} type="button" aria-label="Delete message" title="Delete message" className="cursor-pointer m-1 felx self-center mb-2 shrink-0 rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5M14.5 3a1 1 0 0 1-1 1H13v9.5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 3 13.5V4h-.5a1 1 0 1 1 0-2h3.086A2 2 0 0 1 7.5 1h1a2 2 0 0 1 1.914 1H13.5a1 1 0 0 1 1 1M4 4v9.5A1.5 1.5 0 0 0 5.5 15h5a1.5 1.5 0 0 0 1.5-1.5V4zM6.5 2a1 1 0 0 0-1.414 0h4.828A1 1 0 0 0 8.5 2z"/>
                        </svg>
                    </button>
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
                    <Image src={conversation.image} alt="Avatar" width={50} height={50} unoptimized className="self-start h-10 w-10 shrink-0 rounded-full object-cover" />
                )
                : (
                    <div className="h-10 self-start w-10 shrink-0 rounded-full object-cover"></div>
                )
            }
            <div className="min-w-0 w-[100%] flex flex-col items-start">
                {
                    (message.type === "image") ? (
                        <div className="max-w-[80%] md:max-w-[50%] lg:max-w-[40%] rounded-2xl rounded-tl-sm bg-[#eaebed] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                            {
                            (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                                <span className="mb-2 block font-semibold">{conversation?.name}</span>
                            ): (<></>)
                            }
                            <MessageContent message={message} />
                        </div>
                    ): (
                    <div className="max-w-[95%] rounded-2xl rounded-tl-sm bg-[#eaebed] px-4 py-3 text-sm text-slate-800 shadow-sm break-words">
                        {
                        (index === 0 || messages.get(conversation.id)![index - 1].senderId !== message.senderId || message.date.getTime() - messages.get(conversation.id)![index - 1].date.getTime() > 60000) ? (
                            <span className="mb-2 block font-semibold">{conversation?.name}</span>
                        ): (<></>)
                        }
                        <MessageContent message={message} />
                        </div>
                )
                }    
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
}