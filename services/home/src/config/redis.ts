import { Redis } from "ioredis";
import { REDIS_HOST, REDIS_PORT } from "./config";


export const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  maxRetriesPerRequest: 1,
  connectTimeout: 700,
  enableOfflineQueue: false
});

redis.on("error", (err) => {
  console.log(err)
  return;
});

