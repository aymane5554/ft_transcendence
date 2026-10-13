"use client";
import { useEffect, useState } from "react";
import { socket } from "@/lib/socket";

const Notif = () => {
  const [isConnected, setIsConnected] = useState(false);
  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    socket.on("connection", onConnect);
  }, []);
  return (
    <div>
      <p>{isConnected ? "user is connected" : "user not connected"}</p>
    </div>
  );
};

export default Notif;
