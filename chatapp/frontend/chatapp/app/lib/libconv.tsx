import { useEffect, useRef, useState } from "react";
import { ConversationClass } from "../ui/sidebar";
import { Message } from "../ui/conversation";

export const useConversation = (setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>,
    setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>,
    messages: Map<string, Message[]>
    ) => {
    const fetchedPendingMessages = useRef(false);

    useEffect(() => {
    if (fetchedPendingMessages.current) return;
    fetchedPendingMessages.current = true;

    async function fetchPendingMessages() {
        console.log("Fetching pending messages...");
        const data = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pending`, {
        credentials: 'include',
        });

        const pendingMessages = await data.json();
        
        if (pendingMessages && pendingMessages.length > 0) {
            const newMessages = pendingMessages.map((msg: { id: string; type: string; conv_id: string; content: string; sender_id: string; receiver_id: string; timestamp: string }) => new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp)));
            setMessages((prevMessages) => {
                const updatedMessages = new Map(prevMessages);
                newMessages.forEach((msg: Message) => {
                    const conversationMessages = updatedMessages.get(msg.conv_id) || [];
                    updatedMessages.set(msg.conv_id, [...conversationMessages, msg]);
                });
                return updatedMessages;
            });
            setNews((prev)=>{
                const updatedNews = new Map(prev);
                newMessages.forEach((msg: Message) => {
                    if (msg.senderId !== localStorage.getItem('user_id')) {
                    const currentCount = updatedNews.get(msg.conv_id) || 0;
                    updatedNews.set(msg.conv_id, currentCount + 1);
                    }
                });
                return updatedNews;
            });
        }
    }
    fetchPendingMessages();
    return () => {
        setMessages(new Map());
        setNews(new Map());
    };
    }, []);
}

export const sendMessage = (conversation: ConversationClass, inputMessage: string, socketRef: React.RefObject<WebSocket | null>, setInputMessage: React.Dispatch<React.SetStateAction<string>>) => {
if (inputMessage.trim() && conversation) {
    socketRef.current?.send(JSON.stringify({
    type: 'chat',
    content: inputMessage,
    conv_id: conversation.id,
    sender_id: localStorage.getItem('user_id'),
    receiver_id: conversation.receiverId,
    }));
    setInputMessage('');
}};

export const updateConversationOrder =  (conversations: ConversationClass[], setConversations: React.Dispatch<React.SetStateAction<ConversationClass[]>>, newMessage: Message) => {
    setConversations((prevConversations) => {
        const conversationIndex = prevConversations.findIndex(
        (conv) => conv.id === newMessage.conv_id
        );

        if (conversationIndex <= 0) {
            return prevConversations;
        }

        const updatedConversations = prevConversations.slice();
        const [updatedConversation] = updatedConversations.splice(conversationIndex, 1);
        updatedConversations.unshift(updatedConversation);
        return updatedConversations;
    });
}