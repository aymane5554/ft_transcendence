import { useEffect, useRef, useState } from "react";
import { ConversationClass } from "../ui/sidebar";
import { Message } from "../ui/conversation";
import { deleteMessageCache } from "./libcache";
import { set_toast } from "@/utils/toast";

const MAX_MESSAGE_SIZE_BYTES = 1 * 1024 * 1024;

export const sendMessage = (conversation: ConversationClass, inputMessage: string, socketRef: React.RefObject<WebSocket | null>, setInputMessage: React.Dispatch<React.SetStateAction<string>>, userId: string) => {
const content = inputMessage.trim();
if (!content) {
    set_toast("Message cannot be empty", 0);
    return;
}
if (new TextEncoder().encode(content).length > MAX_MESSAGE_SIZE_BYTES) {
    set_toast("Message must be 1 MB or smaller", 0);
    return;
}
if (conversation) {
    if (socketRef.current?.readyState !== WebSocket.OPEN) {
        set_toast("Chat connection is unavailable", 0);
        return;
    }
    socketRef.current?.send(JSON.stringify({
    type: 'chat',
    content,
    conv_id: conversation.id,
    sender_id: userId,
    receiver_id: conversation.receiverId,
    }));
    setInputMessage('');
}};

export const deleteMessage = async (messageId: string, conversation: ConversationClass, dbRef: any | null, setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>, socketRef: React.RefObject<WebSocket | null>) => {
    if (messageId) {
        if (socketRef.current?.readyState !== WebSocket.OPEN) {
            set_toast("Chat connection is unavailable", 0);
            return;
        }
        try {
        socketRef.current?.send(JSON.stringify({
            type: 'delete_message',
            content: messageId,
            title: '',
            receiver_id: conversation.receiverId,
            sender_id: conversation.senderId,
            conv_id: conversation.id,
        }));
        } catch {
            set_toast("Failed to delete the message", 0);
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
