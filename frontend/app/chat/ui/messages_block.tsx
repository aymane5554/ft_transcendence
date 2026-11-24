import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { ConversationClass } from "./sidebar";
import { MessageContent } from "./message_content";
import { Message } from "./conversation";
import  MessageComponent  from "./message";
import { addMessage, ChatDB, getConvPrevMessages } from "../lib/libcache";
import { IDBPDatabase } from "idb/build/entry.js";
import { Uploads } from "./conversation";
import { set_toast } from "@/utils/toast";
import type { ChatUser } from "../page";
import { LoaderCircle } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL;

function UploadImagePreview({ file }: { file: File }) {
    const imageRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const url = URL.createObjectURL(file);
        const image = imageRef.current;
        if (image)
            image.src = url;

        return () => {
            if (image)
                image.removeAttribute("src");
            URL.revokeObjectURL(url);
        };
    }, [file]);

    return <img ref={imageRef} alt={file.name} className="max-w-full max-h-full object-contain" />;
}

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
    const initialHistoryReadyRef = useRef<Set<string>>(new Set());
    const previousConversationIdRef = useRef(conversation.id);
    const initialScrollDoneRef = useRef(false);
    const [initialHistoryVersion, setInitialHistoryVersion] = useState(0);
    const isScrollRef = useRef<boolean>(false);
    const paginationAnchorRef = useRef<{ messageId: string; offsetTop: number } | null>(null);
    const [paginationMarker, setPaginationMarker] = useState<string | null>(null);

    const markPaginationBoundary = (previousFirstMessageId: string | undefined) => {
        setPaginationMarker(previousFirstMessageId ?? null);
    };

    useLayoutEffect(() => {
        if (isScrollRef.current){
            isScrollRef.current = false;
            const messageList = messageListRef.current;
            const anchor = paginationAnchorRef.current;

            if (!messageList || !anchor) {
                paginationAnchorRef.current = null;
                return;
            }

            const anchorElement = messageList.querySelector(`[data-message-id="${anchor.messageId}"]`) as HTMLDivElement | null;
            if (anchorElement) {
                const currentOffsetTop = anchorElement.offsetTop;
                messageList.scrollTop += currentOffsetTop - anchor.offsetTop;
            }

            paginationAnchorRef.current = null;
        }
    }, [messages]);

    useLayoutEffect(() => {
        const messageList = messageListRef.current;
        if (previousConversationIdRef.current !== conversation.id) {
            previousConversationIdRef.current = conversation.id;
            initialScrollDoneRef.current = false;
        }
        if (!messageList || !initialHistoryReadyRef.current.has(conversation.id) ||
            initialScrollDoneRef.current) {
            return;
        }

        const conversationMessages = messages.get(conversation.id) || [];
        const firstPendingMessage = conversationMessages.find(
            message => message.isPending
        );
        if (firstPendingMessage) {
            const pendingElement = messageList.querySelector(
                `[data-message-id="${firstPendingMessage.id}"]`
            ) as HTMLDivElement | null;
            if (pendingElement) {
                messageList.scrollTop += pendingElement.getBoundingClientRect().top -
                    messageList.getBoundingClientRect().top;
            } else {
                messageList.scrollTop = messageList.scrollHeight;
            }
        } else {
            messageList.scrollTop = messageList.scrollHeight;
        }
        initialScrollDoneRef.current = true;
    }, [conversation.id, initialHistoryVersion, messages]);

    useEffect(() => {
        const messageList = messageListRef.current;
        if (!messageList)
            return;
        const handleScroll = async () => {
            if (messageList.scrollTop <= 0 && !loadingRef.current) {
                loadingRef.current = true;
                setIsLoading(true);

                try {
                let cachedMessages: Message[] = [];
                let limit = 20;

                let lastMessageId = "";
                let lastMessageTimestamp;
                const currentMessages = messagessRef.current.get(conversation.id) || [];
                if (currentMessages.length > 0) {
                    lastMessageId = currentMessages[0].id;
                    lastMessageTimestamp = currentMessages[0].timestamp;

                    const anchorElement = messageList.querySelector(`[data-message-id="${currentMessages[0].id}"]`) as HTMLDivElement | null;
                    if (anchorElement) {
                        paginationAnchorRef.current = {
                            messageId: currentMessages[0].id,
                            offsetTop: anchorElement.offsetTop,
                        };
                    }
                }
                cachedMessages = await getConvPrevMessages(conversation.id, lastMessageTimestamp, limit, dbRef.current as IDBPDatabase<ChatDB>);
                limit -= cachedMessages.length;

                if (limit <= 0)
                {
                    setMessages(prevMessages => {
                        const updatedMessages = new Map(prevMessages);
                        const currentMessages = updatedMessages.get(conversation.id) || [];
                        updatedMessages.set(conversation.id, [...cachedMessages, ...currentMessages]);
                        messagessRef.current = updatedMessages;
                        return updatedMessages;
                    });
                    markPaginationBoundary(cachedMessages[0]?.id);
                    isScrollRef.current = true;
                    return ;
                }
                if (cachedMessages.length > 0)
                    lastMessageId = "&last_message_id=" + cachedMessages[0].id;
                else if (currentMessages.length > 0)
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
                    const addedMessagesCount = oldMessages.length + cachedMessages.length;
                    setMessages(prevMessages => {
                        const updatedMessages = new Map(prevMessages);
                        const currentMessages = updatedMessages.get(conversation.id) || [];
                        updatedMessages.set(conversation.id, [...oldMessages, ...cachedMessages, ...currentMessages]);
                        messagessRef.current = updatedMessages;
                        return updatedMessages;
                    });
                    if (addedMessagesCount > 0) {
                        markPaginationBoundary(currentMessages[0]?.id);
                    } else {
                        setPaginationMarker(null);
                    }
                    isScrollRef.current = true;
                } else {
                    set_toast("Failed to fetch previous messages", 0);
                }
                } catch {
                    set_toast("Failed to fetch previous messages", 0);
                } finally {
                    loadingRef.current = false;
                    setIsLoading(false);
                }
            }
        };
        messageList.addEventListener("scroll", handleScroll);
        return () => messageList.removeEventListener("scroll", handleScroll);
    }, [conversation.id]);

    useEffect(() => {
        const is_scroll = (messageListRef.current && messageListRef.current.scrollHeight > messageListRef.current.clientHeight)
        if (loadingFirstTimeRef.current.get(conversation.id) || conversation === null) {
            return;
        }
        loadingFirstTimeRef.current.set(conversation.id, true);
        if (is_scroll) {
            initialHistoryReadyRef.current.add(conversation.id);
            setInitialHistoryVersion(version => version + 1);
            return;
        }
        let limit = Math.round((messageListRef!.current!.clientHeight / (parseFloat(getComputedStyle(document.documentElement).fontSize))) / 2.5) || 20 // 2.5 is min height of a message and 6rem in padding-y + 1rem in font-size
        limit -= messagessRef.current.get(conversation.id)?.length || 0;
        if (limit <= 0) {
            initialHistoryReadyRef.current.add(conversation.id);
            setInitialHistoryVersion(version => version + 1);
            return;
        }
        let cachedMessages: Message[] = [];

        async function fetchCachedMessages() {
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
        }
        fetchCachedMessages()
        .then(() =>{
            if (limit <= 0)
            {
                initialHistoryReadyRef.current.add(conversation.id);
                setInitialHistoryVersion(version => version + 1);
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
                    const ret = new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp), msg.is_read, msg.title, false);
                    addMessage(ret, dbRef.current as IDBPDatabase<ChatDB>);
                    return ret;
                });
                initialHistoryReadyRef.current.add(conversation.id);
                setInitialHistoryVersion(version => version + 1);
                setMessages(prevMessages => {
                    const updatedMessages = new Map(prevMessages);
                    const currentMessages = updatedMessages.get(conversation.id) || [];
                    updatedMessages.set(conversation.id, [...oldMessages, ...cachedMessages, ...currentMessages]);
                    messagessRef.current = updatedMessages;
                    return updatedMessages;
                });
            })
            .catch(error => {
                initialHistoryReadyRef.current.add(conversation.id);
                setInitialHistoryVersion(version => version + 1);
                set_toast("Failed to fetch previous messages", 0);
            });
        });
    }, [conversation]);

    const conversationMessages = messages.get(conversation.id) || [];
    const pendingBoundaryId = conversationMessages.find(message => message.isPending)?.id;

    return(
        <div ref={messageListRef} className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] p-4">
        {
            (isLoading) ? (<div className="flex justify-center items-center h-fit"><LoaderCircle className="animate-spin" size={24} /></div>) : (<></>)
        }
        {conversationMessages.map((message, index) => {
            const isPaginationMarker = paginationMarker === message.id;
            const isPendingMarker = pendingBoundaryId === message.id;
            return (
                <div key={`${message.id || 'unknown'}-${index}-wrapper`} data-message-id={message.id}>
                    {(isPaginationMarker || isPendingMarker) && (
                        <div
                            className="my-3 flex items-center gap-3"
                            aria-label={isPendingMarker ? "Pending messages start here" : "Previously loaded messages"}
                        >
                            <div className="h-px flex-1 bg-slate-300" />
                        </div>
                    )}
                    <MessageComponent key={`${message.id || 'unknown'}-${index}`} message={message} index={index} messages={messages} conversation={conversation} dbRef={dbRef} setMessages={setMessages} socketRef={socketRef} user={user} />
                </div>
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
                                    <UploadImagePreview file={file} />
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
