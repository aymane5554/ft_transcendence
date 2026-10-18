'use client';
import { useEffect, useRef, useState } from "react";
import Sidebar, { ConversationClass } from "./ui/sidebar";
import MobileSidebar from "./ui/msidebar";
import MobileConversation from "./ui/mconversation";
import Conversation from "./ui/conversation";
import './chat.css';
import { Message } from "./ui/conversation";
import {updateConversationOrder} from "./lib/libconv";
import {db_init, getAllMessages, fetchPendingMessages, addMessage, deleteMessageCache} from "./lib/libcache";
import { set_toast } from "@/utils/toast";
import { useSearchParams, usePathname, useRouter } from 'next/navigation';


const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8080';
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080';

export type ChatUser = {
  user_id: string;
  role: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  avatar_id: string | null;
};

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
  const websocketInitRef = useRef(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<ChatUser | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const convIdFromParams = searchParams.get('conversation');

  useEffect(() => {
    if (dbInitRef.current) return;
    dbInitRef.current = true;

    async function init() {
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/user`, {
          credentials: 'include',
        });
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        set_toast(error instanceof Error ? error.message : "Failed to load your chat account", 0);
        setIsLoading(false);
        return;
      }
      if (!res.ok) {
        console.error("Failed to fetch user data:", res.statusText);
        set_toast("Failed to load your chat account", 0);
        setIsLoading(false);
        return;
      }
      const userData = await res.json();
      setUser(userData);
      try {
        dbRef.current = await db_init();
        await fetchPendingMessages(dbRef.current, setMessages, messagessRef, setNews, userData.user_id);
      } catch (error) {
        console.error("Failed to initialize database and load messages:", error);
        set_toast(error instanceof Error ? error.message : "Failed to load chat messages", 0);
        await fetchPendingMessages(null, setMessages, messagessRef, setNews, userData.user_id);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  useEffect(() => {
    messagessRef.current = messages;
  }, [messages]);

  useEffect(() => {
    convRef.current = conversation;
  
    const params = new URLSearchParams(searchParams.toString());
    if (convRef.current != null) {
      params.set('conversation', convRef.current.id);
    } else {
      params.delete('conversation');
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, [conversation]);

  useEffect(() => {
      setConversation(conversations.find(conv => conv.id === convIdFromParams) || null);
    }, [conversations]);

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
    if (!user || websocketInitRef.current) return;
    websocketInitRef.current = true;

    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectDelay = 1000;
    let disposed = false;

    const connect = () => {
      if (disposed || socketRef.current?.readyState === WebSocket.OPEN ||
          socketRef.current?.readyState === WebSocket.CONNECTING) return;

      const socket = new WebSocket(`${WS_BASE}/ws`);
      socketRef.current = socket;

      socket.addEventListener('open', () => {
        // React may unmount the page while this socket is still connecting.
        // Closing a CONNECTING socket causes the browser warning reported here.
        if (disposed) {
          socket.close(1000, 'Component unmounted');
          return;
        }
        reconnectDelay = 1000;
        console.log('Connected to WebSocket server');
      });

      socket.addEventListener('message', async (event) => {
        let data : {type: string; conv_id: string; id: string; content: string; sender_id: string; receiver_id: string; timestamp: string; title: string};
        try {
          data = JSON.parse(event.data);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
          set_toast("Received an invalid chat response", 0);
          return;
        }
      if (data.type === 'chat' || data.type === 'image' || data.type === 'audio' || data.type === 'application') {
        let is_new = true;
        if (messagessRef.current.has(data.conv_id)) {
          is_new = false;
        }
        const newMessage = new Message(data.id, data.type, data.conv_id, data.content, data.sender_id, data.receiver_id, data.timestamp, false, new Date(data.timestamp), false, data.title ?? null);
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          messagessRef.current = updatedMessages;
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
        if (is_new && data.sender_id !== user.user_id)
        {
          async function conversationData()
          {
            const conv_data = await fetch(`${API_BASE}/conversation/${data.conv_id}`, {
              credentials: 'include',
            });
            const conv_json = await conv_data.json();
            return new ConversationClass(
              conv_json.conv_id,
              conv_json.user_id,
              conv_json.ph_id,
              conv_json.sender_id,
              conv_json.name,
              5,
              conv_json.status,
              conv_json.avatar_id ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${conv_json.avatar_id}` : '/avatar.jpg'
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
          newMessage.title = data.title ?? null;
          addMessage(newMessage, dbRef.current);
        }
        updateConversationOrder(conversations, setConversations, newMessage);
      } else if (data.type === 'delete_ack') {
        try {
          await deleteMessageCache(data.content, dbRef.current);
          setMessages((prevMessages) => {
              const updatedMessages = new Map(prevMessages);
              updatedMessages.set(data.conv_id, updatedMessages.get(data.conv_id)?.filter((msg) => msg.id !== data.content) || []);
              return updatedMessages;
        });
        } catch (error) {
          console.error("Error deleting message from cache:", error);
          set_toast("Failed to delete the message", 0);
        }
      } else if (data.type === 'send_error') {
        set_toast(data.content || "Failed to send message", 0);
        const newMessage = new Message(data.id, data.type, data.conv_id, data.content, data.sender_id, data.receiver_id, data.timestamp, true, new Date(data.timestamp), false, data.title ?? null);
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          const conversationMessages = updatedMessages.get(data.conv_id) || [];
          updatedMessages.set(data.conv_id, [...conversationMessages, newMessage]);
          messagessRef.current = updatedMessages;
          return updatedMessages;
        });
      } else if (data.type === 'delete_message') {
        await deleteMessageCache(data.content, dbRef.current);
        setMessages((prevMessages) => {
          const updatedMessages = new Map(prevMessages);
          updatedMessages.set(data.conv_id, updatedMessages.get(data.conv_id)?.filter((msg) => msg.id !== data.content) || []);
          messagessRef.current = updatedMessages;
          return updatedMessages;
        });
      } else if (data.type === 'error') {
        console.error('Error:', data.content);
        set_toast(data.content || "A chat error occurred", 0);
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
        if (!disposed) {
          console.log('WebSocket error:', error);
          set_toast("Chat connection error", 0);
        }
      });

      socket.addEventListener('close', (event) => {
        console.log(`Connection closed. Code: ${event.code}, Reason: ${event.reason}`);
        if (socketRef.current === socket) socketRef.current = null;
        if (!disposed) {
          reconnectTimer = setTimeout(connect, reconnectDelay);
          reconnectDelay = Math.min(reconnectDelay * 2, 30000);
        }
      });
    };

    connect();

    return () => {
      disposed = true;
      websocketInitRef.current = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      const socket = socketRef.current;
      socketRef.current = null;
      // Do not call close() while CONNECTING; the open handler handles a late
      // connection after teardown.
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close(1000, 'Component unmounted');
      }
    };
  }, [user]);

  useEffect(() => {
    if (conversation) {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: 'read',
          content: '',
          conv_id: conversation.id,
          sender_id: user?.user_id,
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
  }, [conversation, user]);

  return (
    (width >= 768) ? (
      <div className="flex h-screen w-full overflow-auto bg-[#f8f9fb] text-slate-800">
        <Sidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} news={news}/>
        {conversation && user ? (
          <Conversation user={user} isLoading={isLoading} socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} status={status} setNews={setNews} dbRef={dbRef} messagessRef={messagessRef}/>
        ) : (
          <div className="flex flex-1 min-h-0 min-w-0 items-center justify-center p-6">
            <h1 className="text-lg font-semibold text-slate-500">NO CONVERSATION SELECTED</h1>
          </div>
        )}
      </div>
    ) : (
      <div className="flex h-screen w-full overflow-auto bg-[#f8f9fb] text-slate-800">
          <MobileConversation user={user} isLoading={isLoading} socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} setConversation={setConversation} status={status} setNews={setNews} dbRef={dbRef} messagessRef={messagessRef}/>
          <MobileSidebar conversation={conversation} setConversation={setConversation} status={status} setStatus={setStatus} conversations={conversations} setConversations={setConversations} news={news}/>
      </div>
    )
  );
}
