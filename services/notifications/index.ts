import "dotenv/config";
import express from "express";
import prodRouter from "./routes/productsRoute";
import cors from "cors";
import http, { type Server } from "http";
import NotifRouter from "./routes/notificationsRoute";
import cookieParser from "cookie-parser";
import { initSocket } from "./socket";
import { redisClient } from "./redis";

const PORT = process.env.PORT_NOTIF || 4040;

const app = express();
app.use(
  cors({
    origin:
      process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/products", prodRouter);
app.use("/notifications", NotifRouter);

const startServer = async () => {
  await redisClient.connect();
  const httpServer: Server = http.createServer(app);
  initSocket(httpServer);
  httpServer.listen(PORT, () => {
    console.log(`server is running on port: ${PORT}`);
  });
};

startServer().catch((err) => {
  console.log("Failed to start the server: ", err);
  process.exit(1);
});
