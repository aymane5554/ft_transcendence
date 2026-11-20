import "dotenv/config"

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export const PORT = Number(process.env.PORT ?? 3002);

export const FRONTEND_URL = required("NEXT_PUBLIC_AUTH_FRONTEND_URL");

export const REDIS_HOST = process.env.REDIS_HOST ?? "redis";
export const REDIS_PORT = Number(process.env.REDIS_PORT ?? 6379);

export const ADMIN_CONTAINER_URL = required("ADMIN_CONTAINER_URL");
export const SEND_ANALYTICS_KEY = required("SEND_ANALYTICS_KEY");
