import { createClient } from "redis";

export const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    connectTimeout: 1000,
    reconnectStrategy: (retry) => {
      if (retry > 1) return new Error("failed to connect to redis");
      return 500;
    },
  },
});
redisClient.on("connect", () => {
  console.log("connecting...");
});
redisClient.on("ready", () => {
  console.log("redis connected!!");
});
redisClient.on("error", (err) => {
  console.log("Redis error", err);
});
