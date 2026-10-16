"use client";

import { useEffect, useRef, useState } from "react";
import { socket } from "@/lib/socket";
import { Bell } from "lucide-react";

type Notification = {
  id: string;
  message: string;
  created_at: string;
  is_read: boolean;
  lpr_id: string | null;
};

type NotificationsResponse = {
  notif: Notification[];
  nextCursor: string | null;
};

type LiveNotification = Pick<Notification, "id" | "message" | "lpr_id">;

const NOTIFICATIONS_URL =
  process.env.NEXT_PUBLIC_NOTIF_URL ?? "http://localhost:4040";

const Notif = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  async function fetchNotifications(cursor?: string | null) {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    const response = await fetch(`${NOTIFICATIONS_URL}/notifications${query}`, {
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message ?? "Unable to load notifications.");
    }

    return data as NotificationsResponse;
  }

  async function loadNotifications() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(data.notif);
      setNextCursor(data.nextCursor);
      setHasLoaded(true);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Unable to load notifications.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadMoreNotifications() {
    if (!nextCursor || isLoadingMore) return;

    setIsLoadingMore(true);
    setError(null);
    try {
      const data = await fetchNotifications(nextCursor);
      setNotifications((current) => [...current, ...data.notif]);
      setNextCursor(data.nextCursor);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Unable to load more notifications.";
      setError(message);
    } finally {
      setIsLoadingMore(false);
    }
  }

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
    if (isOpen && !hasLoaded) {
      void loadNotifications();
    }
  }, [hasLoaded, isOpen]);

  useEffect(() => {
    const handleLiveNotification = (notification: LiveNotification) => {
      const incoming: Notification = {
        ...notification,
        created_at: new Date().toISOString(),
        is_read: false,
      };

      setNotifications((current) => [
        incoming,
        ...current.filter((item) => item.id !== incoming.id),
      ]);
    };

    socket.on("notification", handleLiveNotification);
    socket.connect();

    return () => {
      socket.off("notification", handleLiveNotification);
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
            {isLoading && (
              <li className="px-3 py-4 text-sm text-(--text-secondary) sm:px-4">
                Loading notifications...
              </li>
            )}

            {!isLoading && error && (
              <li className="px-3 py-4 text-sm text-red-600 sm:px-4">
                {error}
              </li>
            )}

            {!isLoading && !error && notifications.length === 0 && (
              <li className="px-3 py-4 text-sm text-(--text-secondary) sm:px-4">
                No notifications yet.
              </li>
            )}

            {notifications.map((notification) => (
              <li
                key={notification.id}
                className={`min-w-0 px-3 py-3 sm:px-4 ${
                  notification.is_read ? "" : "bg-(--secondary)/10"
                }`}
              >
                <p className="wrap-break-word text-sm text-(--text-primary)">
                  {notification.message}
                </p>
                <span className="text-xs text-(--text-caption)">
                  {new Date(notification.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>

          {nextCursor && (
            <button
              type="button"
              onClick={() => void loadMoreNotifications()}
              disabled={isLoadingMore}
              className="w-full border-t border-(--borders) px-3 py-3 text-sm font-medium text-(--tertiary) hover:bg-(--secondary)/20 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
            >
              {isLoadingMore ? "Loading..." : "Load more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Notif;
