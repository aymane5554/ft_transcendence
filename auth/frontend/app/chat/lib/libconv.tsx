import { useEffect, useRef, useState } from "react";
import { ConversationClass } from "../ui/sidebar";
import { Message } from "../ui/conversation";
import { deleteMessageCache } from "./libcache";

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

export const deleteMessage = async (messageId: string, conversation: ConversationClass, dbRef: any | null, setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>, socketRef: React.RefObject<WebSocket>) => {
    if (messageId) {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/message/${messageId}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) {
            console.error("Error deleting message:", res.statusText);
        } else {
            await deleteMessageCache(messageId, dbRef.current);
            setMessages((prevMessages) => {
                const updatedMessages = new Map(prevMessages);
                updatedMessages.set(conversation.id, updatedMessages.get(conversation.id)?.filter((msg) => msg.id !== messageId) || []);
                return updatedMessages;
            });
            socketRef.current?.send(JSON.stringify({
                type: 'delete_message',
                content: messageId,
                title: '',
                receiver_id: conversation.receiverId,
                sender_id: conversation.senderId,
                conv_id: conversation.id,
            }));
        }
    }
};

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