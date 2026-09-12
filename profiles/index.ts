import express, { type Express, type Request, type Response } from "express";
import { usersRouter } from "./routes/usersRouter.ts";
import { pharmacyRouter } from "./routes/pharmacyRouter.ts";
import cookieParser from "cookie-parser";
import cors from "cors";

const app: Express = express();
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use("/profile/user", usersRouter);
app.use("/profile/pharmacy", pharmacyRouter);

app.listen(4000, () => {
  console.log();
});
