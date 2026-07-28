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
              <input type="submit" value="Send"/>
        </form>
      </div>
    </div>
  );
}
