'use client';
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { set_toast } from "@/utils/toast";

export class ConversationClass {
  constructor(public id: string, public receiverId: string, public phId: string, public senderId: string, public name: string, public rating: number, public status: string, public image: string) {}
}

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8080';
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080';

export default function Sidebar({ conversation, setConversation, status, setStatus, conversations, setConversations, news }: 
  { conversation: ConversationClass | null;
    setConversation: React.Dispatch<React.SetStateAction<ConversationClass | null>>; 
    status: Map<string, string>;
    setStatus: React.Dispatch<React.SetStateAction<Map<string, string>>> 
    conversations: ConversationClass[];
    setConversations: React.Dispatch<React.SetStateAction<ConversationClass[]>>;
    news: Map<string, number>;
  }) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const conversationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function fetchConversations() {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE}/conversations`, {
          credentials: 'include',
        });
        const data = await response.json();
        if (!Array.isArray(data)) {
          console.error('Invalid response format:', data);
          set_toast("Unable to load conversations", 0);
          setIsLoading(false);
          return;
        }
        setConversations(
            data.map(
            (conv: { conv_id: string; user_id: string; ph_id: string; sender_id: string; name: string; status: string, phone: string; avatar_id: string | null }) =>
              {
                setStatus((prevStatus) => {
                  const updatedStatus = new Map(prevStatus);
                  updatedStatus.set(conv.conv_id, conv.status);
                  return updatedStatus;
                });
                return new ConversationClass(
                conv.conv_id,
                conv.user_id,
                conv.ph_id,
                conv.sender_id,
                conv.name,
                5,
                conv.status,
                conv.avatar_id ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${conv.avatar_id}` : '/avatar.jpg');
              }
          )
        );
      } catch (error) {
        console.error('Error fetching conversations:', error);
        set_toast(error instanceof Error ? error.message : "Unable to load conversations", 0);
      } finally {
        setIsLoading(false);
      }
    }
    fetchConversations();
  }, []);

  const handleConversationClick = (e: React.MouseEvent<HTMLDivElement>, conversation: ConversationClass) => {
    setConversation(conversation);
    if (conversationRef.current) {
      conversationRef.current.style.backgroundColor = '#f8f9fb';
    }
    conversationRef.current = e.currentTarget;
    conversationRef.current.style.backgroundColor = '#c2e9d4';
  };

  const filteredConversations = (searchTerm === '') ? conversations : conversations.filter((conv) => conv.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const uniqueConversations = Array.from(new Map(filteredConversations.map((conv) => [conv.id, conv])).values());

  return (
    <aside className="flex w-full max-w-[20%] min-w-[280px] overflow-y-auto flex-col border-r border-[#cacaca] bg-[#f8f9fb] p-2.5">
      <h1 className="px-2.5 py-2.5 text-xl font-bold text-slate-800">Conversations</h1>
      <div className="px-2.5 pb-2.5">
        <div className="flex w-full items-center rounded-lg border border-slate-300 bg-slate-100 px-3 py-2.5 text-sm text-slate-600 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#8a8a8a" className="mr-2 shrink-0" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
          </svg>
          <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="min-w-0 flex-1 border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
        </div>
      </div>

      {isLoading ? (
        Array.from({ length: 5 }, (_, index) => (
          <div key={`sidebar-skeleton-${index}`} className="mb-2 flex animate-pulse items-center rounded-lg px-3 py-3">
            <div className="h-12 w-12 shrink-0 rounded-full bg-slate-200" />
            <div className="ml-3 flex min-w-0 flex-1 flex-col gap-2">
              <div className="h-3 w-full rounded-full bg-slate-200" />
              <div className="h-2.5 w-2/3 rounded-full bg-slate-200" />
            </div>
          </div>
        ))
      ) : uniqueConversations.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-8">
          <p className="text-sm text-slate-500">No conversations found</p>
        </div>
      ) : (
        uniqueConversations.map((currConversation) => (
          <div key={currConversation.id} className={`mb-2 flex ${conversation?.id === currConversation.id ? 'bg-[#c2e9d4]' : ''} cursor-pointer items-center rounded-lg px-3 py-3`} onClick={(e) => handleConversationClick(e, currConversation)}>
            <Image src={currConversation.image} alt="Avatar" width={50} height={50} unoptimized className="h-12 w-12 shrink-0 rounded-full object-cover" />
            <div className="ml-3 flex min-w-0 flex-1 flex-col">
              <div className="flex min-w-0 flex-row items-center justify-between">
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                  {currConversation.name}
                </span>
                {
                  (news.get(currConversation.id) || 0) > 0 && conversation?.id !== currConversation.id ? (
                    <span className="rounded-full self-center bg-[#c2e9d4] px-2 py-0.5 text-[0.8em] font-bold text-[#57b37a]">
                    {news.get(currConversation.id)}
                    </span>
                  ) : ''
                }
              </div>
              <div>
                {
                  (status.get(currConversation.id) === 'online') ? (
                    <span className="flex w-fit flex-row rounded-full bg-[#c2e9d4] px-2 py-0.5 text-xs text-[#57b37a]">
                      <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill mr-1 self-center" viewBox="0 0 16 16">
                        <circle cx="8" cy="8" r="8"/>
                      </svg>
                      {status.get(currConversation.id)}
                      </span>
                  ) : (
                    <span className="flex flex-row text-xs text-slate-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill mr-1 self-center" viewBox="0 0 16 16">
                        <circle cx="8" cy="8" r="8"/>
                      </svg>
                      {status.get(currConversation.id)}
                      </span>
                  )
                }
              </div>
            </div>
          </div>
        ))
      )}
    </aside>
  );
}