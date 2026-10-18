import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ConversationClass } from "./sidebar";
import { MessageContent } from "./message_content";
import { Message } from "./conversation";
import  MessageComponent  from "./message";
import { addMessage, ChatDB, getConvPrevMessages } from "../lib/libcache";
import { IDBPDatabase } from "idb/build/entry.js";
import { DashRing } from "./upload_ui";
import { Uploads } from "./conversation";
import { set_toast } from "@/utils/toast";
import type { ChatUser } from "../page";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8080';
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080';

export default function MessagesBlock({ socketRef, conversation, messages, setMessages, status, setNews, dbRef, messagessRef, uploads, user }:{ 
    socketRef: React.RefObject<WebSocket | null>;
    conversation: ConversationClass;
    messages: Map<string, Message[]>;
    setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>;
    status: Map<string, string>;
    setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>;
    dbRef: React.RefObject<any | null>;
    messagessRef: React.RefObject<Map<string, Message[]>>;
    uploads : Uploads[];
    user: ChatUser;
}) {
    const messageListRef = useRef<HTMLDivElement | null>(null);
    const loadingRef = useRef<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const loadingFirstTimeRef = useRef<Map<string, boolean>>(new Map());
    const scrollHeightRef = useRef<number>(0);
    const isScrollRef = useRef<boolean>(false);

    useEffect(() => {
        messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight});
    }, [conversation.id]);

    useEffect(() => {
        if (isScrollRef.current){
            isScrollRef.current = false;
            messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight - scrollHeightRef.current});
        }
        else{
            messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight });
        }
    }, [messages]);

    useEffect(() => {
        if (!messageListRef.current || loadingRef.current)
            return;
        loadingRef.current = true;
        messageListRef.current.addEventListener("scroll", async () => {
            if (!messageListRef.current)
                return;
            if (messageListRef.current.scrollTop <= 0) {
                setIsLoading(true);

                let cachedMessages: Message[] = [];
                let limit = 20;

                console.log("fetching from cache");
                let lastMessageId;
                let lastMessageTimestamp;
                if (!messagessRef.current.has(conversation.id))
                {
                    lastMessageId = undefined;
                    lastMessageTimestamp = undefined;
                }
                else
                {
                    lastMessageId = messagessRef.current.get(conversation.id)?.[0]?.id;
                    lastMessageTimestamp = messagessRef.current.get(conversation.id)![0].timestamp;
                }
                cachedMessages = await getConvPrevMessages(conversation.id, lastMessageTimestamp, limit, dbRef.current as IDBPDatabase<ChatDB>);
                limit -= cachedMessages.length;
                console.log("cached messages length: ", cachedMessages.length);

                if (limit == 0)
                {
                    setMessages(prevMessages => {
                        const updatedMessages = new Map(prevMessages);
                        const currentMessages = updatedMessages.get(conversation.id) || [];
                        updatedMessages.set(conversation.id, [...cachedMessages, ...currentMessages]);
                        messagessRef.current = updatedMessages;
                        return updatedMessages;
                    });
                    loadingRef.current = false;
                    setIsLoading(false);
                    return ;
                }
                console.log("fetching from backend");
                if (cachedMessages.length > 0)
                    lastMessageId = "&last_message_id=" + cachedMessages[0].id;
                else if (messagessRef.current.has(conversation.id) && messagessRef.current.get(conversation.id)!.length > 0)
                    lastMessageId = "&last_message_id=" + messagessRef.current.get(conversation.id)![0].id;
                const response = await fetch(API_BASE + `/previous_messages/${conversation.id}?limit=${limit}${lastMessageId}`, {
                    method: "GET",
                    credentials: "include",
                });
                if (response.ok) {
                    const data = await response.json();
                    const oldMessages = data.map((msg: any) => {
                        const ret = new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp), msg.is_read, msg.title);
                        addMessage(ret, dbRef.current as IDBPDatabase<ChatDB>);
                        return ret;
                    });
                    setMessages(prevMessages => {
                        const updatedMessages = new Map(prevMessages);
                        const currentMessages = updatedMessages.get(conversation.id) || [];
                        updatedMessages.set(conversation.id, [...oldMessages, ...cachedMessages, ...currentMessages]);
                        messagessRef.current = updatedMessages;
                        return updatedMessages;
                    });
                    scrollHeightRef.current = messageListRef.current?.scrollHeight;
                    isScrollRef.current = true;
                    loadingRef.current = false;
                    setIsLoading(false);
                } else {
                    console.error("Failed to fetch previous messages");
                    set_toast("Failed to fetch previous messages", 0);
                    loadingRef.current = false;
                    setIsLoading(false);
                }
            }
        })
    }, []);

    useEffect(() => {
        const is_scroll = (messageListRef.current && messageListRef.current.scrollHeight > messageListRef.current.clientHeight)
        if (loadingFirstTimeRef.current.get(conversation.id) || is_scroll || conversation === null) {
            return;
        }
        loadingFirstTimeRef.current.set(conversation.id, true);
        let limit = Math.round((messageListRef!.current!.clientHeight / (parseFloat(getComputedStyle(document.documentElement).fontSize))) / 2.5) || 20 // 2.5 is min height of a message and 6rem in padding-y + 1rem in font-size
        limit -= messagessRef.current.get(conversation.id)?.length || 0;
        let cachedMessages: Message[] = [];

        async function fetchCachedMessages() {
            console.log("fetching from cache");
            let lastMessageId;
            let lastMessageTimestamp;
            if (!messagessRef.current.has(conversation.id))
            {
                lastMessageId = undefined;
                lastMessageTimestamp = undefined;
            }
            else
            {
                lastMessageId = messagessRef.current.get(conversation.id)?.[0]?.id;
                lastMessageTimestamp = messagessRef.current.get(conversation.id)?.[0]?.timestamp;
            }
            cachedMessages = await getConvPrevMessages(conversation.id, lastMessageTimestamp,limit, dbRef.current as IDBPDatabase<ChatDB>);
            limit -= cachedMessages.length;
            console.log("cached messages length: ", cachedMessages.length);
        }
        fetchCachedMessages()
        .then(() =>{
            if (limit == 0)
            {
                setMessages(prevMessages => {
                    const updatedMessages = new Map(prevMessages);
                    const currentMessages = updatedMessages.get(conversation.id) || [];
                    updatedMessages.set(conversation.id, [...cachedMessages, ...currentMessages]);
                    messagessRef.current = updatedMessages;
                    return updatedMessages;
                });
                return ;
            }
            // calculate how much left to scroll
            let lastMessage = "";
            if (cachedMessages.length > 0)
            {
                lastMessage = "&last_message_id=" + cachedMessages[0].id;
            }
            else if (messagessRef.current.has(conversation.id) && messagessRef.current.get(conversation.id)!.length > 0)
            {
                lastMessage = "&last_message_id=" + messagessRef.current.get(conversation.id)![0].id;
            }
            console.log("fetching from backend");
            fetch(API_BASE + `/previous_messages/${conversation.id}?limit=${limit}${lastMessage}`, {
                method: "GET",
                credentials: "include",
            })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    throw new Error("Failed to fetch previous messages");
                }
            })
            .then(data => {
                const oldMessages = data.map((msg: any) => {
                    const ret = new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp), msg.is_read, msg.title);
                    addMessage(ret, dbRef.current as IDBPDatabase<ChatDB>);
                    return ret;
                });
                console.log("old messages length: ", oldMessages.length);
                setMessages(prevMessages => {
                    const updatedMessages = new Map(prevMessages);
                    const currentMessages = updatedMessages.get(conversation.id) || [];
                    updatedMessages.set(conversation.id, [...oldMessages, ...cachedMessages, ...currentMessages]);
                    messagessRef.current = updatedMessages;
                    return updatedMessages;
                });
                scrollHeightRef.current = messageListRef!.current!.scrollHeight || 0;
                isScrollRef.current = true;
            })
            .catch(error => {
                console.error("Error fetching previous messages:", error);
                set_toast(error instanceof Error ? error.message : "Failed to fetch previous messages", 0);
            });
        });
    }, [conversation]);

    return(
        <div ref={messageListRef} className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] p-4">
        {
            (isLoading) ? (<div className="flex justify-center items-center h-fit"><DashRing /></div>) : (<></>)
        }
        {messages.get(conversation.id)?.map((message, index) => {
            return (
                <MessageComponent key={`${message.id || 'unknown'}-${index}`} message={message} index={index} messages={messages} conversation={conversation} dbRef={dbRef} setMessages={setMessages} socketRef={socketRef} user={user} />
            );
        })}
        {uploads.length > 0 && (
          <div className="flex w-full flex-col px-12 gap-2">
            {uploads.map((upload) => (
              <div key={upload.id} className="flex self-end max-w-[100%] rounded-2xl rounded-tr-sm bg-[#c2e9d4] px-4 py-3 text-sm text-slate-800 shadow-sm">
                    <div className="flex flex-col gap-2 w-full">
                        {Array.from(upload.files).map((file, index) => (
                            <div key={index} className="text-xs text-slate-500">
                                {file.type.startsWith("image/") ? (
                                    <Image src={URL.createObjectURL(file)} alt={file.name} width={500} height={500} className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <span>{file.name}</span>
                                )}
                            </div>
                        ))}
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                            <div
                                className="h-full rounded-full bg-[#0E6245] transition-[width] duration-300"
                                style={{ width: `${Math.min(100, Math.max(0, upload.progress))}%` }}
                            />
                        </div>
                    </div>
              </div>
            ))}
          </div>
        )}
        </div>
    )
}