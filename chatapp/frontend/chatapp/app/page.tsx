'use client';
import {useEffect, useState} from "react";
import Sidebar from "./ui/sidebar";
import Image from "next/image";
import './globals.css';

class Message {
  constructor(public content: string, public senderId: string, public receiverId: string, public timestamp: string) {}
}

export class Conversation {
    constructor(public name: string, public rating: number, public status: string, public image: string) {}
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    new Message("hello", "user1", "user2", "13:37"),
    new Message("hi", "user2", "user1", "13:38"),
    new Message("how are you?", "user1", "user2", "13:39"),
    new Message("hello", "user1", "user2", "13:40"),
    new Message("hi", "user2", "user1", "13:41"),
    new Message("how are you?", "user1", "user2", "13:42"),
    new Message("hello", "user1", "user2", "13:43"),
    new Message("hi", "user2", "user1", "13:44"),
    new Message("how are you?", "user1", "user2", "13:45"),
    new Message("hello", "user1", "user2", "13:46"),
    new Message("hi", "user2", "user1", "13:47"),
    new Message("how are you?", "user1", "user2", "13:48"),
    new Message("hello", "user1", "user2", "13:49"),
    new Message("hi", "user2", "user1", "13:50"),
    new Message("how are you?", "user1", "user2", "13:51"),
    new Message("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH HH ", "user1", "user2", "13:52"),
    new Message("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh h h h h h h h h h h h h h h h h h h h h h h h h h h h ", "user2", "user1", "13:53"),

  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [receiverId, setReceiverId] = useState<string>('');

  const [conversations, setConversations] = useState<Conversation[]>([]);

      useEffect(() => {
          async function fetchConversations() {
              try 
              {
                  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/conversations`, {
                      credentials: 'include',
                  });
                  const data = await response.json();
                  for (const conv of data.conversations) {
                      setConversations([...conversations, new Conversation(conv.name, 5, 'offline', 'avatar.jpg')]);
                  }
              } 
              catch (error) {
                  console.error('Error fetching conversations:', error);
              }
          }
          fetchConversations();
      }, []);

  let socket: WebSocket | null = null;
  useEffect(() => {
    socket = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL}/ws`);

    socket.addEventListener('open', (event) => {
      console.log('Connected to WebSocket server');
    });

    socket.addEventListener('message', (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'chat') {
            console.log('Received chat message:', data.text);
        }
        else if (data.type === 'error') {
            console.error('Error:', data.text);
        }
        else if (data.type === 'info') {
            console.log('Info:', data.text);
        }
    });

    socket.addEventListener('error', (error) => {
        console.error('WebSocket Error:', error);
    });

    socket.addEventListener('close', (event) => {
        console.log(`Connection closed. Code: ${event.code}, Reason: ${event.reason}`);
    });
  }, []);

  const sendMessage = () => {
    if (inputMessage.trim() && receiverId) {
      socket?.send(JSON.stringify({
        type: 'chat',
        content: inputMessage,
        receiver_id: receiverId
      }));
      setInputMessage('');
    }
  }
  const handleSubmit = (e : React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage();
  }


  return (
    
    <div className="main-container">
      <Sidebar conversations={conversations} />
      <div className="chat-container">
        <div id="conversation-header">
          <h1>
            Welcome to ChatApp!
          </h1>
        </div>
        <div className="messages-list">
          {
            messages.map((message, index) => (
              (message.senderId === "user1") ?
              <div key={index} className="message-from-container">
                <Image src="/avatar.jpg" alt="Avatar" width={50} height={50} style={{borderRadius: '50%'}} className="message-avatar"/>
                <div key={index} className="message-block" style={{display: 'flex', flexDirection: 'column', marginRight: '10px', width: '100%', minWidth: '0'}}>
                  <div key={index} className="message-from">
                    <span style={{fontWeight: 'bold', display: 'block', width: '100%', textAlign: 'right', marginBottom: '10px'}}>{message.senderId}</span>
                    {message.content}
                  </div>
                  <span style={{width: '100%', textAlign: 'right', display: 'block', fontSize: '0.8em', color: '#888', marginBottom: '10px'}}>
                    {message.timestamp}
                  </span>
                 </div>
                </div>
               :
              <div key={index} className="message-to-container">
                <Image src="/avatar.jpg" alt="Avatar" width={50} height={50} style={{borderRadius: '50%'}} className="message-avatar"/>
                <div key={index} className="message-block" style={{display: 'flex', flexDirection: 'column', marginLeft: '10px', width: '100%', minWidth: '0'}}>
                  <div key={index} className="message-to">
                    <span style={{fontWeight: 'bold', display: 'block', marginBottom: '10px'}}>{message.senderId}</span>
                    {message.content}
                  </div>
                  <span style={{width: '100%', textAlign: 'left', display: 'block', fontSize: '0.8em', color: '#888', marginBottom: '10px'}}>
                    {message.timestamp}
                  </span>
                </div>
              </div>
            ))
          }
        </div>
        <div className="inputs-container" style={{display: 'flex', padding: '10px', alignItems: 'center', justifyContent: 'space-between'}}>
        <div className="message-input-container">
        <form id="msg-form" className="message-form" onSubmit={handleSubmit}>
              <input className="message-input" onChange={(e) => setInputMessage(e.target.value)} type="text" name="msg" placeholder="Type your message here..." required/>
              <button type="submit" className="send-button">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="white">
                  <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z"/>
                </svg>
              </button>
        </form>
        </div>
        <form id="sendfile">
          <input type="file" id="file-input" style={{display: 'none'}} />
          <label htmlFor="file-input" className="file-upload-button" style={{display: 'inline', cursor: 'pointer'}}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="geometricPrecision"
              textRendering="geometricPrecision"
              imageRendering="optimizeQuality"
              fillRule="evenodd"
              clipRule="evenodd"
              viewBox="0 0 397 511.92"
              id="sendfile-icon"
            >
              <path
                fillRule="nonzero"
                fill="#0e6245"
                d="M370.42 212.78c4.94-6.51 14.23-7.78 20.73-2.85 6.51 4.94 7.78 14.23 2.84 20.73L216.08 464.63c-20.06 26.3-49.03 42.03-79.53 46.18-30.03 4.09-61.64-3.04-87.78-22.38a15.67 15.67 0 0 1-2.56-1.94c-25.65-20.04-41.01-48.64-45.1-78.71-4.09-30.05 3.06-61.66 22.39-87.79.53-.88 1.16-1.71 1.86-2.47L239.33 36.15c16.39-19.23 34.57-31.3 54.79-34.97 20.41-3.71 41.94 1.25 64.75 16.18l.97.69.26.2.03.02c10.88 8.4 19.01 17.76 24.58 27.84 5.98 10.85 8.96 22.5 9.17 34.68.27 16.39-3.62 30.03-9.87 42.56-5.75 11.55-13.57 22.01-21.92 32.99l-198.2 260.67c-8.38 11.02-20.48 17.61-33.2 19.34-12.16 1.66-24.98-1.14-35.71-8.75-.96-.57-1.86-1.25-2.69-2.05-10.23-8.32-16.36-19.95-18.03-32.15-1.71-12.69 1.4-26.09 9.76-37.09L255.26 131.1c4.93-6.5 14.22-7.77 20.73-2.84 6.5 4.94 7.77 14.23 2.84 20.73L107.59 374.2c-3.4 4.48-4.66 10-3.95 15.26.71 5.22 3.4 10.17 7.86 13.56l.05.05c4.46 3.36 9.96 4.61 15.2 3.9 5.23-.71 10.18-3.39 13.57-7.85l198.2-260.67c7.26-9.55 14.07-18.66 18.9-28.34 4.33-8.68 7.02-17.98 6.85-28.86-.12-7.25-1.94-14.25-5.57-20.85-3.56-6.45-8.94-12.61-16.3-18.34-16.01-10.43-30.3-14.04-43.06-11.73-13.02 2.37-25.5 11.03-37.5 25.07L48.04 336.59c-15.1 19.85-20.69 44.13-17.55 67.24 3.08 22.65 14.58 44.16 33.77 59.22.75.46 1.47 1 2.14 1.62 19.67 14.5 43.51 19.85 66.21 16.76 22.67-3.08 44.19-14.61 59.24-33.82.48-.76 1.03-1.48 1.65-2.17l176.92-232.66z"
              />
            </svg>
          </label>
        </form>
        </div>
      </div>
    </div>
  );
}
