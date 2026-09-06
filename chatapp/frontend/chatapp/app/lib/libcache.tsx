import { openDB, DBSchema, IDBPDatabase } from "idb";
import { Message } from "@/app/ui/conversation";

export interface ChatDB extends DBSchema {
  messages: {
    key: string;              // matches Message.id
    value: Message;
    indexes: {
      byTimestamp: number;
      byConversation: [string, number]; // [conv_id, timestamp]
    };
  };
}

export const db_init = async (): Promise<IDBPDatabase<ChatDB>> => {
  return await openDB<ChatDB>('ft_transcendence', 1, {
    upgrade(db) {
      const store = db.createObjectStore('messages', { keyPath: 'id' });
      store.createIndex('byTimestamp', 'timestamp');
      store.createIndex('byConversation', ['conv_id', 'timestamp']);
    },
  });
};

export const getConvPrevMessages = async (conv_id: string, last_message_id: string | undefined, limit: number, db: IDBPDatabase<ChatDB>) => {
  const lastMessage = last_message_id ? await db.get('messages', last_message_id) : null;
  const range = lastMessage ? IDBKeyRange.bound(
    [conv_id, -Infinity],
    [conv_id, lastMessage.timestamp]
  ) : IDBKeyRange.lowerBound([conv_id, -Infinity]);

  const messages = await db.getAllFromIndex('messages', 'byConversation', range);
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].id === last_message_id) {
      messages.splice(i, 1);
      break;
    }
  }
  return messages.slice(-limit);
};

export const addMessage = async (message: Message, db: IDBPDatabase<ChatDB>) => {
  await db.put('messages', message);
};

export const getAllMessages = async (db: IDBPDatabase<ChatDB>) => {
  return await db.getAllFromIndex('messages', 'byTimestamp');
};

export const getMessagesByConversation = async (conv_id: string, db: IDBPDatabase<ChatDB>) => {
  const range = IDBKeyRange.bound(
    [conv_id, -Infinity],
    [conv_id, Infinity]
  );
  return await db.getAllFromIndex('messages', 'byConversation', range);
};

export const updateMessage = async (message: Message, db: IDBPDatabase<ChatDB>) => {
  await db.put('messages', message);
};

export async function fetchPendingMessages(db: IDBPDatabase<ChatDB> | null, setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>, messagesRef: React.RefObject<Map<string, Message[]>>, setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>) {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/pending`;
    const data = await fetch(url, {
        credentials: 'include',
    });
    if (!data.ok) {
        console.error("Error fetching pending messages:", data.statusText);
        return;
    }
    const pendingMessages = await data.json();
    
    if (pendingMessages && pendingMessages.length > 0) {
    const newMessages = pendingMessages.map((msg: { id: string; type: string; conv_id: string; content: string; sender_id: string; receiver_id: string; timestamp: string; is_read: boolean }) => {
        const ret =  new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp), msg.is_read);
        if (db && msg.is_read)
        {
          addMessage(ret, db);
        } 
        return ret;
    });
    setMessages((prevMessages) => {
        const updatedMessages = new Map(prevMessages);
        newMessages.forEach((msg: Message) => {
            const conversationMessages = updatedMessages.get(msg.conv_id) || [];
            updatedMessages.set(msg.conv_id, [...conversationMessages, msg]);
        });
        messagesRef.current = updatedMessages;
        return updatedMessages;
    });
    setNews((prev)=>{
        const updatedNews = new Map(prev);
        newMessages.forEach((msg: Message) => {
        if (msg.senderId !== localStorage.getItem('user_id') && !msg.is_read) {
          const currentCount = updatedNews.get(msg.conv_id) || 0;
          updatedNews.set(msg.conv_id, currentCount + 1);
        }
        });
        return updatedNews;
    });
    }
}