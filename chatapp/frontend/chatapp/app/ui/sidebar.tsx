'use client';
import Image from "next/image";
import { useEffect, useState, useRef } from "react";

export class ConversationClass {
  constructor(public id: string, public receiverId: string, public senderId: string, public name: string, public rating: number, public status: string, public image: string) {}
}

export default function Sidebar({ conversation, setConversation, status, setStatus, conversations, setConversations }:
  { 
    conversation: ConversationClass | null;
    setConversation: React.Dispatch<React.SetStateAction<ConversationClass | null>>;
    status: Map<string, string>;
    setStatus: React.Dispatch<React.SetStateAction<Map<string, string>>>;
    conversations: ConversationClass[];
    setConversations: React.Dispatch<React.SetStateAction<ConversationClass[]>>
  })
  {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const conversationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function fetchConversations() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/conversations`, {
          credentials: 'include',
        });
        const data = await response.json();
        setConversations(
          data.map(
            (conv: { conv_id: string; user_id: string; sender_id: string; name: string; status: string, phone: string }) =>
              {
                setStatus((prevStatus) => {
                  const updatedStatus = new Map(prevStatus);
                  updatedStatus.set(conv.conv_id, conv.status);
                  return updatedStatus;
                });
                return new ConversationClass(
                conv.conv_id,
                conv.user_id,
                conv.sender_id,
                conv.name,
                5,
                conv.status,
                'avatar.jpg',);
              }
          ),
        );
      } catch (error) {
        console.error('Error fetching conversations:', error);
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

  return (
    <aside className="flex w-full max-w-[20%] min-w-[280px] flex-col border-r border-[#cacaca] bg-[#f8f9fb] p-2.5">
      <h1 className="px-2.5 py-2.5 text-xl font-bold text-slate-800">Conversations</h1>
      <div className="px-2.5 pb-2.5">
        <div className="flex w-full items-center rounded-lg border border-slate-300 bg-slate-100 px-3 py-2.5 text-sm text-slate-600 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#8a8a8a" className="mr-2 shrink-0" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
          </svg>
          <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="min-w-0 flex-1 border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
        </div>
      </div>
      {filteredConversations.map((currConversation) => (
        <div key={currConversation.id} className={`flex ${conversation?.id === currConversation.id ? 'bg-[#c2e9d4]' : ''} cursor-pointer items-center rounded-lg px-3 py-3 mb-2`} onClick={(e) => handleConversationClick(e, currConversation)}>
          <Image src={`/${currConversation.image}`} alt="Avatar" width={50} height={50} className="h-12 w-12 shrink-0 rounded-full object-cover" />
          <div className="ml-3 flex min-w-0 flex-1 flex-col">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                {currConversation.name}
              </span>
              <span className="ml-2 inline-flex items-center rounded-md bg-[#c2e9d4] px-2 py-0.5 text-[0.8em] font-medium text-[#0e6245]">
                <svg xmlns="http://www.w3.org/2000/svg" width="0.8em" height="0.8em" fill="currentColor" className="mr-1" viewBox="0 0 16 16">
                  <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z" />
                </svg>
                {currConversation.rating.toFixed(1)}
              </span>
            </div>
            <div>
              {
                (status.get(currConversation.id) === 'online') ? (
                  <span className="flex flex-row text-xs w-fit text-[#57b37a] bg-[#c2e9d4] rounded-full px-2 py-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill self-center mr-1" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="8"/>
                    </svg>
                    {status.get(currConversation.id)}
                    </span>
                ) : (
                  <span className="flex flex-row text-xs text-slate-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill self-center mr-1" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="8"/>
                    </svg>
                    {status.get(currConversation.id)}
                    </span>
                )
              }
            </div>
          </div>
        </div>
      ))}
    </aside>
  );
}