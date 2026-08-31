'use client';
import { useEffect, useRef, useState } from "react";
import Sidebar, { ConversationClass } from "./ui/sidebar";
import MobileSidebar from "./ui/msidebar";
import MobileConversation from "./ui/mconversation";
import Conversation from "./ui/conversation";
import './globals.css';
import { Message } from "./ui/conversation";
import {updateConversationOrder} from "./lib/libconv";
import {db_init, getAllMessages, fetchPendingMessages, addMessage } from "./lib/libcache";

export default function Home() {
  const [conversation, setConversation] = useState<ConversationClass | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [messages, setMessages] = useState<Map<string, Message[]>>(new Map());
  const messagessRef = useRef<Map<string, Message[]>>(messages);
  const [width, setWidth] = useState<number>(0);
  const [status, setStatus] = useState<Map<string, string>>(new Map());
  const [news, setNews] = useState<Map<string, number>>(new Map());
  const [conversations, setConversations] = useState<ConversationClass[]>([]);
  const convRef = useRef<ConversationClass | null>(conversation);
  const dbRef = useRef<any>(null);
  const dbInitRef = useRef(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (dbInitRef.current) return;
    dbInitRef.current = true;

    async function init() {
      try {
        dbRef.current = await db_init();

        console.log("Database initialized successfully.");
        const cachedMessages = await getAllMessages(dbRef.current);
        const messagesMap = new Map<string, Message[]>();
        cachedMessages.forEach((msg: Message) => {
          if (!messagesMap.has(msg.conv_id)) {
            messagesMap.set(msg.conv_id, []);
          }
          messagesMap.get(msg.conv_id)?.push(msg);
        });

        setMessages(messagesMap);
        messagessRef.current = messagesMap;
        await fetchPendingMessages(dbRef.current, setMessages, messagesMap, setNews);
        setIsLoading(false);
      } catch (error) {
        console.error("Failed to initialize database and load messages:", error);
      }
    }
    init();
  }, []);

  useEffect(() => {
    messagessRef.current = messages;
  }, [messages]);

  useEffect(() => {
    convRef.current = conversation;
  }, [conversation]);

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
    if (socketRef.current) return;
    const socket = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL}/ws`);
    socketRef.current = socket;

    socket.addEventListener('open', () => {
      console.log('Connected to WebSocket server');
    });

    socket.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'chat') {
        let is_new = true;
        if (messagessRef.current.has(data.conv_id)) {
          is_new = false;
        }
        const newMessage = new Message(data.id, data.type, data.conv_id, data.content, data.sender_id, data.receiver_id, data.timestamp, false, new Date(data.timestamp));
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          return updatedMessages;
        });
        if (!convRef.current || convRef.current.id !== data.conv_id) {
            setNews((prev)=>{
              const updatedNews = new Map(prev);
              const currentCount = updatedNews.get(data.conv_id) || 0;
              updatedNews.set(data.conv_id, currentCount + 1);
              return updatedNews;
            });
        }
        if (is_new && data.sender_id !== localStorage.getItem('user_id'))
        {
          async function conversationData()
          {
            const conv_data = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/conversation/${data.conv_id}`, {
              credentials: 'include',
            });
            const conv_json = await conv_data.json();
            return new ConversationClass(
              conv_json.conv_id,
              conv_json.user_id,
              conv_json.sender_id,
              conv_json.name,
              5,
              conv_json.status,
              'avatar.jpg'
            );
          }
          conversationData().then((res) => {
            const newConversation = res;
            setConversations((prevConversations) => {
              const updatedConversations = [newConversation, ...prevConversations];
              return updatedConversations;
            });
          })
        }
        if (convRef.current && convRef.current.id === data.conv_id) {
          socketRef.current?.send(JSON.stringify({
            type: 'read',
            content: '',
            conv_id: data.conv_id,
            sender_id: data.sender_id,
            receiver_id: data.receiver_id,
          }));
          newMessage.is_read = true;
          addMessage(newMessage, dbRef.current);
        }
        updateConversationOrder(conversations, setConversations, newMessage);
      }
      else if (data.type === 'image' || data.type === 'audio') {
        const newMessage = new Message(data.id, data.type, data.conv_id, data.content, data.sender_id, data.receiver_id, data.timestamp, false, new Date(data.timestamp));
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          return updatedMessages;
        });
        if (!convRef.current || convRef.current.id !== data.conv_id) {
            setNews((prev)=>{
              const updatedNews = new Map(prev);
              const currentCount = updatedNews.get(data.conv_id) || 0;
              updatedNews.set(data.conv_id, currentCount + 1);
              return updatedNews;
            });
        }
        if (convRef.current && convRef.current.id === data.conv_id) {
          socketRef.current?.send(JSON.stringify({
            type: 'read',
            content: '',
            conv_id: data.conv_id,
            sender_id: data.sender_id,
            receiver_id: data.receiver_id,
          }));
          newMessage.is_read = true;
          addMessage(newMessage, dbRef.current);
        }
        updateConversationOrder(conversations, setConversations, newMessage);
      } else if (data.type === 'send_error') {
        const newMessage = new Message(data.id, data.type, data.conv_id, data.content, data.sender_id, data.receiver_id, data.timestamp, true, new Date(data.timestamp));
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
      console.log('WebSocket error:', error);
    });

    socket.addEventListener('close', (event) => {
      console.log(`Connection closed. Code: ${event.code}, Reason: ${event.reason}`);
    });

    return () => {
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (conversation) {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: 'read',
          content: '',
          conv_id: conversation.id,
          sender_id: localStorage.getItem('user_id'),
          receiver_id: conversation.receiverId,
        }));
        const unread_messages = messages.get(conversation.id) || [];
        unread_messages.forEach((msg) => {
          if (!msg.is_read) {
            msg.is_read = true;
            addMessage(msg, dbRef.current);
          }
        });
      }
      setNews((prev) => {
        const updatedNews = new Map(prev);
        updatedNews.set(conversation.id, 0);
        return updatedNews;
      });
    }
  }, [conversation]);

  return (
    (width >= 768) ? (
      <div className="flex h-screen w-screen overflow-scroll bg-[#f8f9fb] text-slate-800">
        <Sidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} news={news}/>
        {conversation ? (
          <Conversation isLoading={isLoading} socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} status={status} setNews={setNews}/>
        ) : (
          <div className="flex flex-1 min-h-0 min-w-0 items-center justify-center p-6">
            <h1 className="text-lg font-semibold text-slate-500">NO CONVERSATION SELECTED</h1>
          </div>
        )}
      </div>
    ) : (
      <div className="flex h-screen w-screen bg-[#f8f9fb] text-slate-800">
          <MobileConversation isLoading={isLoading} socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} setConversation={setConversation} status={status} setNews={setNews}/>
          <MobileSidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} news={news}/>
      </div>
    )
  );
}
