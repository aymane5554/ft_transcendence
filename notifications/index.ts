import express from "express";
import prodRouter from "./routes/productsRoute.ts";
import cors from "cors";
import http, { type Server } from "http";
import NotifRouter from "./routes/notificationsRoute.ts";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/products", prodRouter);
const httpServer: Server = http.createServer(app);
//init the socket here
app.use("/notifications", NotifRouter);

httpServer.listen(4001, () => {
  console.log("server is running on port 4001");
});
