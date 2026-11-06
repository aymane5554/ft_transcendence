import "dotenv/config";
import express, { type Express } from "express";
import { usersRouter } from "./routes/usersRouter";
import { pharmacyRouter } from "./routes/pharmacyRouter";
import cookieParser from "cookie-parser";
import cors from "cors";
import { redisClient } from "./redis";

const PORT = process.env.PORT_PROFILES || 8000;

const app: Express = express();
app.use(
  cors({
    origin: process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/profile/user", usersRouter);
app.use("/profile/pharmacy", pharmacyRouter);

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`Listening on Port: ${PORT}`);
  });

  void redisClient.connect().catch((error) => {
    console.error("Redis unavailable; continuing without Redis:", error);
  });
};

startServer();
