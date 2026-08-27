import express, { type Express, type Request, type Response } from "express";
import { usersRouter } from "./routes/usersRouter.ts";

const app: Express = express();
app.use(express.json());
app.use("/users", usersRouter);

app.listen(4000);
