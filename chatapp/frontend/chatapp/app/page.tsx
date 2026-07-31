'use client';
import {useEffect, useState} from "react";
import Sidebar from "./ui/sidebar";
import './globals.css';

class Message {
  constructor(public content: string, public senderId: string, public receiverId: string) {}
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    new Message("hello", "user1", "user2"),
    new Message("hi", "user2", "user1"),
    new Message("how are you?", "user1", "user2")
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [receiverId, setReceiverId] = useState<string>('');

  let socket: WebSocket | null = null;

  useEffect(() => {
    socket = new WebSocket(`/chat/ws`);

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
      <Sidebar />
      <div className="chat-container">
        <h1>
          Welcome to ChatApp!
        </h1>
        <div className="messages-list">
          {
            messages.map((message, index) => (
              (message.senderId === "user1") ?
              <div key={index} className="message-from">
                <span style={{fontWeight: 'bold', display: 'block'}}>{message.senderId}</span>
                {message.content}
              </div> :
              <div key={index} className="message-to">
                <span style={{fontWeight: 'bold', display: 'block'}}>{message.senderId}</span>
                {message.content}
              </div>
            ))
          }
        </div>
        <form id="msg-form" className="message-form" onSubmit={handleSubmit}>
              <input className="message-input" onChange={(e) => setInputMessage(e.target.value)} type="text" name="msg" placeholder="Type your message here..." required/>
              <button type="submit" className="send-button">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="white">
                  <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z"/>
                </svg>
              </button>
        </form>
      </div>
    </div>
  );
}
