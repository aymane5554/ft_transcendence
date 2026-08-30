import { useEffect, useRef, useState } from "react";
import { ConversationClass } from "../ui/sidebar";
import { Message } from "../ui/conversation";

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