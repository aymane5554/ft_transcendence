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
    <div ref={menuRef} className="relative px-1 sm:px-5">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-(--tertiary) transition-colors hover:bg-(--secondary)/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary)"
      >
        <Bell size={24} className="cursor-pointer" />
      </button>

      {isOpen && (
        <div className="fixed left-1/2 top-16 z-50 mt-2 w-[calc(100vw-1rem)] max-w-80 -translate-x-1/2 overflow-hidden rounded-lg border border-(--borders) bg-(--background) text-(--text-primary) shadow-lg sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 sm:max-w-none sm:translate-x-0">
          <div className="border-b border-(--borders) px-3 py-3 font-semibold text-(--tertiary) sm:px-4">
            Notifications
          </div>

          <ul className="max-h-[40vh] divide-y divide-(--borders) overflow-y-auto">
            {sampleNotifications.map((n) => (
              <li key={n.id} className="min-w-0 px-3 py-3 sm:px-4">
                <p className="wrap-break-word text-sm font-medium text-(--text-primary)">
                  {n.title}
                </p>
                <p className="wrap-break-word text-sm text-(--text-secondary)">
                  {n.message}
                </p>
                <span className="text-xs text-(--text-caption)">{n.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Notif;
