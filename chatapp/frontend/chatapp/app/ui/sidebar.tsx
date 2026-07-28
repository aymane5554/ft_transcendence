'use client';
import '../globals.css';
import {useEffect, useState} from "react";


export default function Sidebar() {
    
    const [conversations, setConversations] = useState<string[]>([]);

    useEffect(() => {
        setConversations(['Conversation 1', 'Conversation 2', 'Conversation 3']);
    }, [conversations]);

    return (
        <div className="sidebar">
        <h1>Conversations</h1>
        {conversations.map((conversation, index) => (
            <div key={index} className="conversation">
            {conversation}
            </div>
        ))}
        </div>
  );
}