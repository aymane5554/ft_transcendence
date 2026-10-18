import { deleteDB, openDB, DBSchema, IDBPDatabase } from "idb";
import { Message } from "../ui/conversation";
import { set_toast } from "@/utils/toast";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8080';
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080';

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
  const openChatDb = () => openDB<ChatDB>('ft_transcendence', 2, {
    upgrade(db, _oldVersion, _newVersion, transaction) {
      const store = db.objectStoreNames.contains('messages')
        ? transaction.objectStore('messages')
        : db.createObjectStore('messages', { keyPath: 'id' });
      if (!store.indexNames.contains('byTimestamp')) {
        store.createIndex('byTimestamp', 'timestamp');
      }
      if (!store.indexNames.contains('byConversation')) {
        store.createIndex('byConversation', ['conv_id', 'timestamp']);
      }
    },
  });

  try {
    return await openChatDb();
  } catch (error) {
    console.warn('Chat cache is unavailable; recreating it:', error);
    set_toast("Chat cache is unavailable", 0);
    await deleteDB('ft_transcendence');
    return await openChatDb();
  }
};

export const getConvPrevMessages = async (conv_id: string, last_message_timestamp: string | undefined, limit: number, db: IDBPDatabase<ChatDB> | null) => {
  if (!db) return [];
  try {
    const range = IDBKeyRange.bound(
      [conv_id, -Infinity],
      [conv_id, Infinity]
    );

    const messages = await db.getAllFromIndex('messages', 'byConversation', range);
    if (!last_message_timestamp) return messages.slice(-limit);

    const lastMessageIndex = messages.findIndex(({ timestamp }) => timestamp === last_message_timestamp);
    if (lastMessageIndex < 0) return [];

    return messages.slice(Math.max(0, lastMessageIndex - limit), lastMessageIndex);
  } catch (error) {
    console.warn('Unable to read the chat cache:', error);
    set_toast("Unable to read cached chat messages", 0);
    return [];
  }
};

export const addMessage = async (message: Message, db: IDBPDatabase<ChatDB> | null) => {
  if (!db) return;
  try {
    await db.put('messages', message);
  } catch (error) {
    console.warn('Unable to write to the chat cache:', error);
    set_toast("Unable to save the chat message", 0);
  }
};

export const deleteMessageCache = async (messageId: string, db: IDBPDatabase<ChatDB> | null) => {
  if (!db) return;
  try {
    await db.delete('messages', messageId);
  } catch (error) {
    console.warn('Unable to delete the chat message from cache:', error);
    set_toast("Unable to delete the cached message", 0);
  }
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

export const getNewestMessage = async (
  db: IDBPDatabase<ChatDB> | null,
): Promise<Message | undefined> => {
  if (!db) return undefined;
  const transaction = db.transaction('messages', 'readonly');
  const cursor = await transaction.store
    .index('byTimestamp')
    .openCursor(null, 'prev');
  return cursor?.value;
};

export const updateMessage = async (message: Message, db: IDBPDatabase<ChatDB>) => {
  await db.put('messages', message);
};

export async function fetchPendingMessages(db: IDBPDatabase<ChatDB> | null, setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>, messagesRef: React.RefObject<Map<string, Message[]>>, setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>, userId: string) {
    const lastmessage = await getNewestMessage(db);
    const lastMessageId = lastmessage ? lastmessage.id : null;
    const arg = lastmessage ? `?last_message_timestamp=${lastmessage.timestamp}` : '';
    const url = `${API_BASE}/pending${arg}`;
    const data = await fetch(url, {
        credentials: 'include',
    });
    if (!data.ok) {
        console.error("Error fetching pending messages:", data.statusText);
        set_toast("Unable to load pending messages", 0);
        return;
    }
    const pendingMessages = await data.json();
    
    if (pendingMessages && pendingMessages.length > 0) {
    const newMessages = pendingMessages.map((msg: { id: string; type: string; conv_id: string; content: string; sender_id: string; receiver_id: string; timestamp: string; is_read: boolean; title: string }) => {
        const ret =  new Message(msg.id, msg.type, msg.conv_id, msg.content, msg.sender_id, msg.receiver_id, msg.timestamp, false, new Date(msg.timestamp), msg.is_read, msg.title);
        if (msg.type === 'delete_request') {
          deleteMessageCache(msg.content, db);
          return ret;
        }
        else if (db && msg.is_read)
        {
          addMessage(ret, db);
        } 
        return ret;
    });
    setMessages((prevMessages) => {
        const updatedMessages = new Map(prevMessages);
        newMessages.forEach((msg: Message) => {
          if (lastmessage && msg.timestamp <= lastmessage.timestamp) {
            return;
          }
          if (msg.type !== 'delete_request' && msg.id !== lastMessageId) {
            const conversationMessages = updatedMessages.get(msg.conv_id) || [];
            updatedMessages.set(msg.conv_id, [...conversationMessages, msg]);
          }
        });
        messagesRef.current = updatedMessages;
        return updatedMessages;
    });
    setNews((prev)=>{
        const updatedNews = new Map(prev);
        newMessages.forEach((msg: Message) => {
        if (msg.senderId !== userId && !msg.is_read) {
          const currentCount = updatedNews.get(msg.conv_id) || 0;
          updatedNews.set(msg.conv_id, currentCount + 1);
        }
        });
        return updatedNews;
    });
    }
}