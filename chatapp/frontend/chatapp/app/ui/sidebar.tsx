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

    useEffect(() => {
        async function fetchConversations() {
            try 
            {
                const response = await fetch('http://localhost:8080/chat/conversations', {
                    credentials: 'include',
                });
                const data = await response.json();
                console.log('Fetched conversations:', data);
            } 
            catch (error) {
                console.error('Error fetching conversations:', error);
            }
        }

        fetchConversations();
    }, []);
    return (
        <div className="sidebar">
        <h1 style={{fontSize: '1.5em', fontWeight: 'bold', padding: '10px'}}>Conversations</h1>
        <div id="search-container-wrapper" style={{padding: '10px', marginBottom: '10px'}}>
        <div id="search-container">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#8a8a8a" className="search-icon"  viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
            </svg>
            <input type="text" placeholder="Search..." className="search-input" />
        </div>
        </div>
        {conversations.map((conversation, index) => (
            <div key={index} className="conversation" style={{display: 'flex', alignItems: 'center', padding: '10px', cursor: 'pointer'}}>
                <Image src={`/${conversation.image}`} alt="Avatar" width={50} height={50} className="conversation-image"/>
                <div style={{flex:'1', display: 'flex', flexDirection: 'column', marginLeft: '10px', minWidth: '0'}}>
                <div style={{flex: '1', display: 'flex', justifyContent: 'space-between', minWidth: '0'}}>
                    <span style={{flex: '1', textOverflow: 'ellipsis', overflow: 'hidden', minWidth: '0',}}>
                        {conversation.name}
                    </span>
                    <span style={{backgroundColor: '#c2e9d4', color: '#0e6245', padding: '2px 5px', fontSize: '0.8em', borderRadius: '5px', height: 'fit-content'}}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="0.8em" height="0.8em" fill="currentColor"  viewBox="0 0 16 16" style={{marginRight: '3px'}}>
                            <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
                        </svg>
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