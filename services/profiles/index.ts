import express, { type Express, type Request, type Response } from "express";
import { usersRouter } from "./routes/usersRouter";
import { pharmacyRouter } from "./routes/pharmacyRouter";
import cookieParser from "cookie-parser";
import cors from "cors";
import * as dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT_PROFILE || 8000;

const app: Express = express();
app.use(
  cors({
    origin:
      process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/profile/user", usersRouter);
app.use("/profile/pharmacy", pharmacyRouter);

app.listen(PORT, () => {
  console.log(`Listing on Port : ${PORT}`);
});
