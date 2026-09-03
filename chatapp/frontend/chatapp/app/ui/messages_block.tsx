import Image from "next/image";
import { useEffect, useRef } from "react";
import { ConversationClass } from "./sidebar";
import { MessageContent } from "./message_content";
import { Message } from "./conversation";
import  MessageComponent  from "./message";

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
    }, [conversation.id]);

    // useEffect(() => {
    //     console.log("messageListRef.current:", messageListRef.current);
    //     if (!messageListRef.current) return;
    //     messageListRef.current?.addEventListener("scroll", async () => {
    //         const scroll_height = messageListRef.current?.scrollHeight;
    //         if (messageListRef.current?.scrollTop === 0) {
    //             const response = await fetch(process.env.NEXT_PUBLIC_BACKEND_URL + `/previous_messages/${conversation.id}?limit=20&last_message_id=${messages.get(conversation.id)?.[0]?.id}`, {
    //                 method: "GET",
    //                 credentials: "include",
    //             });
    //             if (response.ok) {
    //                 const data = await response.json();
    //                 console.log("Fetched previous messages:", data.length);
    //                 if (data.length > 0) {
    //                     const newMessages = data.map((msg: any) => new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp)));
    //                     setMessages(prevMessages => {
    //                         const updatedMessages = new Map(prevMessages);
    //                         const currentMessages = updatedMessages.get(conversation.id) || [];
    //                         updatedMessages.set(conversation.id, [...newMessages, ...currentMessages]);
    //                         return updatedMessages;
    //                     });
    //                     messageListRef.current?.scrollTo({ top: scroll_height });
    //                 }
    //             } else {
    //                 console.error("Failed to fetch previous messages");
    //             }
    //         }
    //     })

    // }, [messageListRef]);

    return(
        <div ref={messageListRef} className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] p-4">
        {messages.get(conversation.id)?.map((message, index) => {
            return (
                <MessageComponent key={`${message.id || 'unknown'}-${index}`} message={message} index={index} messages={messages} conversation={conversation}/>
            );
        })}
        </div>
    )
}