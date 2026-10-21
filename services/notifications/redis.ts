import { createClient } from "redis";

export const redisClient = createClient({
  url: process.env.REDIS_URL,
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
(async function () {
  try {
    await redisClient.connect();
  } catch (error) {
    console.log("Failed to connect to redis", error);
  }
})();
