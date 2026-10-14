"use client";
import { useEffect, useRef, useState } from "react";
import { socket } from "@/lib/socket";
import { Bell } from "lucide-react";

const sampleNotifications = [
  {
    id: 1,
    title: "New product added",
    message: "Doliprane 1000mg is now available.",
    time: "2 min ago",
  },
  {
    id: 2,
    title: "Low stock",
    message: "Only 3 units of Vitamin C Serum left.",
    time: "1 h ago",
  },
  {
    id: 3,
    title: "Out of stock",
    message: "Hand Sanitizer 500ml is sold out.",
    time: "Yesterday",
  },
  {
    id: 4,
    title: "Out of stock",
    message: "Hand Sanitizer 500ml is sold out.",
    time: "Yesterday",
  },
  {
    id: 5,
    title: "Out of stock",
    message: "Hand Sanitizer 500ml is sold out.",
    time: "Yesterday",
  },
];

const Notif = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  function handleClickOutside(e: MouseEvent) {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  }
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  useEffect(() => {
    socket.on("connect", () => {
      setIsConnected(true);
    });
    socket.connect();
    return () => {
      socket.off("connect", () => {
        setIsConnected(false);
      });
      socket.disconnect();
    };
  }, []);
  return (
    <div ref={menuRef} className="relative px-3 sm:px-5">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-center p-2"
      >
        <Bell size={24} className="cursor-pointer" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-2rem)] max-w-[20rem] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-200 px-4 py-3 font-semibold">
            Notifications
          </div>

          <ul className="max-h-[15vh] divide-y divide-gray-100 overflow-y-scroll">
            {sampleNotifications.map((n) => (
              <li key={n.id} className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">{n.title}</p>
                <p className="wrap-break-word text-sm text-gray-600">
                  {n.message}
                </p>
                <span className="text-xs text-gray-400">{n.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Notif;
