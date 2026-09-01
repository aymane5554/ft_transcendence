import express, { type Express, type Request, type Response } from "express";
import { usersRouter } from "./routes/usersRouter.ts";
import { pharmacyRouter } from "./routes/pharmacyRouter.ts";
import cookieParser from 'cookie-parser';

const app: Express = express();
app.use(cookieParser());
app.use(express.json());
app.use("/profile/user", usersRouter);
app.use("/profile/pharmacy", pharmacyRouter);

app.listen(4000, () => {
    console.log();
});
