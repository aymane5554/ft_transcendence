import { useEffect, useState } from "react";
import { ConversationClass } from "../ui/sidebar";
import { Message } from "../ui/conversation";

export const useConversation = (conversation: ConversationClass, setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>, setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>) => {
    useEffect(() => {
    async function fetchPendingMessages() {
        const data = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pending/${conversation.id}`, {
        credentials: 'include',
        });
        const pendingMessages = await data.json();
        if (pendingMessages && pendingMessages.length > 0) {
        const newMessages = pendingMessages.map((msg: { id: string; content: string; sender_id: string; receiver_id: string; timestamp: string }) => new Message(msg.id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp));
        setMessages((prevMessages) => {
            const updatedMessages = new Map(prevMessages);
            // const conversationMessages = updatedMessages.get(conversation.id) || []; only remove this comment when the server only sends pending messages that are not already in the messages state
            updatedMessages.set(conversation.id, [...newMessages]);
            return updatedMessages;
        });
        }
    }
    fetchPendingMessages();
    setNews((prev)=>{
      const updatedNews = new Map(prev);
      updatedNews.set(conversation.id, 0);
      return updatedNews;
    });
    }, [conversation.id]);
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
