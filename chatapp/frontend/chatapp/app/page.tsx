'use client';
import { useEffect, useRef, useState } from "react";
import Sidebar, { ConversationClass } from "./ui/sidebar";
import MobileSidebar from "./ui/msidebar";
import MobileConversation from "./ui/mconversation";
import Conversation from "./ui/conversation";
import './globals.css';
import { Message } from "./ui/conversation";

export default function Home() {
  const [conversation, setConversation] = useState<ConversationClass | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [messages, setMessages] = useState<Map<string, Message[]>>(new Map());
  const [width, setWidth] = useState<number>(0);
  const [status, setStatus] = useState<Map<string, string>>(new Map());
  const [conversations, setConversations] = useState<ConversationClass[]>([]);

  useEffect(() => {
      const handleResize = () => {
          setWidth(window.innerWidth);
        };
      handleResize();
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
  }, []);

  useEffect(() => {
    const socket = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL}/ws`);
    socketRef.current = socket;

    socket.addEventListener('open', () => {
      console.log('Connected to WebSocket server');
    });

    socket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'chat') {
        const newMessage = new Message(data.id, data.content, data.sender_id, data.receiver_id, data.timestamp);
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          return updatedMessages;
        });

        setConversations((prevConversations) => {
          const updatedConversations = prevConversations.map((c) => {
            if (c.id === data.conv_id && data.conv_id !== conversation?.id) {
              return new ConversationClass(c.id, c.receiverId, c.senderId, c.name, c.rating, c.status, c.image, c.newmessages + 1);
            }
            return c;
          });
          return updatedConversations;
        }
        );
      } else if (data.type === 'send_error') {
        const newMessage = new Message(data.id, data.content, data.sender_id, data.receiver_id, data.timestamp, true);
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          return updatedMessages;
        });
      } else if (data.type === 'error') {
        console.error('Error:', data.content);
      } else if (data.type === 'info') {
        console.log('Info:', data.content);
      }
      else if (data.type === 'user_connected') {
        setStatus((prevStatus) => {
          const updatedStatus = new Map(prevStatus);
          updatedStatus.set(data.conv_id, 'online');
          return updatedStatus;
        });
      }
      else if (data.type === 'user_disconnected') {
        setStatus((prevStatus) => {
          const updatedStatus = new Map(prevStatus);
          updatedStatus.set(data.conv_id, 'offline');
          return updatedStatus;
        });
      }
    });

    socket.addEventListener('error', (error) => {
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
      socketRef.current = null;

    });

    socket.addEventListener('close', (event) => {
      console.log(`Connection closed. Code: ${event.code}, Reason: ${event.reason}`);
    });

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, []);

  return (
    (width >= 768) ? (
      <div className="flex h-screen w-screen overflow-scroll bg-[#f8f9fb] text-slate-800">
        <Sidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} />
        {conversation ? (
          <Conversation socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} status={status}/>
        ) : (
          <div className="flex flex-1 min-h-0 min-w-0 items-center justify-center p-6">
            <h1 className="text-lg font-semibold text-slate-500">NO CONVERSATION SELECTED</h1>
          </div>
        )}
      </div>
    ) : (
      <div className="flex h-screen w-screen bg-[#f8f9fb] text-slate-800">
        {conversation ? (
          <MobileConversation socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} setConversation={setConversation} status={status}/>
        ) : (
          <MobileSidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} />
        )}
      </div>
    )
  );
}
