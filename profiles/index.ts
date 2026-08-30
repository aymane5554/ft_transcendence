import express, { type Express, type Request, type Response } from "express";
import { usersRouter } from "./routes/usersRouter.ts";
import { pharmacyRouter } from "./routes/pharmacyRouter.ts";

const app: Express = express();
app.use(express.json());
app.use("/profile/user", usersRouter);
app.use("/profile/pharmacy", pharmacyRouter);

app.listen(4000);
