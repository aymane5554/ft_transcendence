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
    }, [conversation.id, messages]);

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