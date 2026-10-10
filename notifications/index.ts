import express from "express";
import prodRouter from "./routes/productsRoute";
import cors from "cors";
import http, { type Server } from "http";
import NotifRouter from "./routes/notificationsRoute";
import cookieParser from "cookie-parser";
import { initSocket } from "./socket";

const app = express();
app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/products", prodRouter);
const httpServer: Server = http.createServer(app);
//init the socket here
initSocket(httpServer);
app.use("/notifications", NotifRouter);

httpServer.listen(4001, () => {
  console.log("server is running on port 4001");
});
