import "dotenv/config";

export const PORT = Number(process.env.PORT ?? 3003);
export const FRONTEND_URL = process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL
