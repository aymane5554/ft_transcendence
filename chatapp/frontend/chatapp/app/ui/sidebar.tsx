'use client';
import '../globals.css';
import Image from "next/image";
import {useEffect, useState} from "react";


class Conversation {
    constructor(public name: string, public rating: number, public status: string, public image: string) {}
}

export default function Sidebar() {
    
    const [conversations, setConversations] = useState<Conversation[]>([
        new Conversation("Conversation 1000000000000000000", 5.0, "online", "avatar.jpg"),
        new Conversation("Conversation 2", 4, "offline", "avatar.jpg"),
        new Conversation("Conversation 3", 3, "offline", "avatar.jpg")
    ]);

    return (
        <div className="sidebar">
        <h1>Conversations</h1>
        {conversations.map((conversation, index) => (
            <div key={index} className="conversation" style={{display: 'flex', alignItems: 'center', padding: '10px', cursor: 'pointer'}}>
                <Image src={`/${conversation.image}`} alt="Avatar" width={50} height={50} className="conversation-image"/>
                <div style={{flex:'1', display: 'flex', flexDirection: 'column', marginLeft: '10px', minWidth: '0'}}>
                <div style={{flex: '1', display: 'flex', justifyContent: 'space-between', minWidth: '0'}}>
                    <span style={{flex: '1', textOverflow: 'ellipsis', overflow: 'hidden', minWidth: '0',}}>
                        {conversation.name}
                    </span>
                    <span style={{backgroundColor: '#c2e9d4', color: '#0e6245', padding: '2px 5px', fontSize: '0.8em', borderRadius: '5px', height: 'fit-content'}}>
                        {conversation.rating.toFixed(1)}
                    </span>
                </div>
                <span style={{fontSize: '0.8em', color: '#888'}}>
                    {conversation.status}
                </span>
                </div>
            </div>
        ))}
        </div>
  );
}